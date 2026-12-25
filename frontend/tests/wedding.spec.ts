import { expect, test } from "@playwright/test";
import { createHmac } from "node:crypto";

function signSession(userId = "owner-user-1") {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    tenantId: "tenant-1",
    role: "TENANT_OWNER",
    userId,
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  const signingInput = `${header}.${payload}`;
  const signature = createHmac("sha256", "test-session-secret")
    .update(signingInput)
    .digest("base64url");
  return `${signingInput}.${signature}`;
}

test("couple can open the wedding workspace", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /งานแต่งในฝันดิจิทัล/i }),
  ).toBeVisible();
  await page.getByRole("link", { name: "เปิดแดชบอร์ด" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: "เข้าสู่ระบบ" }),
  ).toBeVisible();
});

test("expired preview reports an unavailable state", async ({ page }) => {
  await page.goto("/preview/expired-preview");

  await expect(
    page.getByText("This preview has expired or is unavailable"),
  ).toBeVisible({ timeout: 10000 });
});

test("guest can open a configured wedding envelope", async ({ page }) => {
  await page.route("**/api/v1/public/projects/project-1", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        projectId: "project-1",
        configuration: {
          couple: { brideName: "Aom", groomName: "Polawat" },
          weddingDate: "2027-02-14",
          theme: { primaryColor: "#C7A86A" },
        },
        envelope: {
          templateId: "champagne-luxury",
          envelopeColor: "#C7A86A",
          initials: "AP",
          openingAnimation: "flap-reveal",
          transitionSpeed: "medium",
          reducedMotion: false,
          soundEnabled: false,
        },
      }),
    });

    await page.route(
      "**/api/v1/public/projects/project-1/rsvp",
      async (route) => {
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({ id: "rsvp-1", isPreview: false }),
        });
      },
    );
  });

  await page.goto("/w/project-1");

  await expect(
    page.getByRole("button", { name: "Open wedding invitation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open wedding invitation" }).click();
  await expect(
    page.getByRole("heading", { name: "Aom & Polawat" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Replay envelope" }),
  ).toBeVisible();
  await page.getByLabel("Guest name").fill("Guest One");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit RSVP" }).click();
  await expect(page.getByRole("status")).toContainText("RSVP submitted");
});

test("couple can add a guest from the mobile dashboard", async ({
  page,
  context,
}) => {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    tenantId: "tenant-1",
    role: "TENANT_OWNER",
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  const signingInput = `${header}.${payload}`;
  const signature = createHmac("sha256", "test-session-secret")
    .update(signingInput)
    .digest("base64url");
  const token = `${signingInput}.${signature}`;

  await context.addCookies([
    {
      name: "wedding_session",
      value: token,
      url: "http://127.0.0.1:3000",
    },
  ]);

  await page.route("**/api/v1/projects/project-1/guests*", async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          guest: {
            id: "guest-1",
            name: "Guest One",
            phone: "0812345678",
            attendanceStatus: "PENDING",
            projectId: "project-1",
          },
        }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        guests: [],
      }),
    });
  });

  await page.goto("/dashboard");
  await expect(
    page.getByRole("heading", { name: "Guest management" }),
  ).toBeVisible();
  await page.getByLabel("Guest name").fill("Guest One");
  await page.getByLabel("Guest phone").fill("0812345678");
  await page.getByRole("button", { name: "Add guest" }).click();
  await expect(page.getByLabel("Guest name")).toHaveValue("");
});

test("staff can issue a QR, recover from denied camera access, and check in a guest", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "wedding_session",
      value: signSession(),
      url: "http://127.0.0.1:3000",
    },
  ]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        enumerateDevices: async () => [
          {
            deviceId: "back-camera",
            kind: "videoinput",
            label: "Back camera",
            groupId: "",
          },
        ],
        getUserMedia: async () => {
          throw new DOMException("Permission denied", "NotAllowedError");
        },
      },
    });
  });
  await page.route("**/api/v1/projects/project-1/guests**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/invitation")) {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: "invitation-1",
          guestId: "guest-1",
          qrToken: "guest-one-qr-token-0123456789",
        }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        guests: [
          {
            id: "guest-1",
            name: "Guest One",
            phone: "0812345678",
            attendanceStatus: "ATTENDING",
          },
        ],
      }),
    });
  });
  let checkedIn = false;
  await page.route(
    "**/api/v1/projects/project-1/checkin/stats",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          totalGuests: 1,
          checkedIn: checkedIn ? 1 : 0,
          checkedInGuests: checkedIn ? 1 : 0,
          pending: checkedIn ? 0 : 1,
          duplicatesRejected: 0,
          overrides: 0,
        }),
      });
    },
  );
  await page.route(
    "**/api/v1/projects/project-1/checkin/guests**",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          guests: [
            {
              id: "guest-1",
              name: "Guest One",
              alreadyCheckedIn: checkedIn,
              checkedInAt: checkedIn ? new Date().toISOString() : null,
            },
          ],
        }),
      });
    },
  );
  await page.route("**/api/v1/public/checkin/validate", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        guestId: "guest-1",
        guestName: "Guest One",
        projectId: "project-1",
        alreadyCheckedIn: checkedIn,
      }),
    });
  });
  await page.route("**/api/v1/projects/project-1/checkin", async (route) => {
    const payload = route.request().postDataJSON() as { override?: boolean };
    if (checkedIn && !payload.override) {
      await route.fulfill({
        status: 409,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "DUPLICATE_CHECK_IN",
            message: "Guest has already checked in",
          },
        }),
      });
      return;
    }
    checkedIn = true;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: "CHECKED_IN",
        guestId: "guest-1",
        projectId: "project-1",
        override: false,
      }),
    });
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/dashboard");
  await expect(
    page.getByRole("heading", { name: "Guest check-in" }),
  ).toBeVisible();
  const checkInPanel = page.getByRole("region", { name: "Guest check-in" });
  await page.getByRole("button", { name: "Start camera scan" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Camera access was denied" }),
  ).toBeVisible();
  await expect(page.getByLabel("Search check-in guests")).toBeVisible();

  await page.getByLabel("Search check-in guests").fill("Guest One");
  await page.getByRole("button", { name: "Search by name" }).click();
  await expect(
    checkInPanel.getByText("Guest One", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Create QR for Guest One" }).click();
  await expect(
    page.getByRole("img", { name: "QR invitation for Guest One" }),
  ).toBeVisible();

  await page
    .getByLabel("Invitation QR token")
    .fill("guest-one-qr-token-0123456789");
  await page.getByRole("button", { name: "Validate invitation" }).click();
  await expect(
    page.getByText("Invitation verified for Guest One"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirm check-in" }).click();
  await expect(
    page.getByRole("status", { name: "Check-in status" }),
  ).toContainText("Guest checked in");
  await expect(page.getByTestId("checked-in-guests")).toHaveText("1");

  await page
    .getByLabel("Invitation QR token")
    .fill("guest-one-qr-token-0123456789");
  await page.getByRole("button", { name: "Validate invitation" }).click();
  await expect(checkInPanel.getByRole("alert")).toContainText(
    "already checked in",
  );
  await page
    .getByLabel("Override reason")
    .fill("Guest arrived with a corrected invitation");
  await page
    .getByRole("button", { name: "Confirm authorized override" })
    .click();
  await expect(
    page.getByRole("status", { name: "Check-in status" }),
  ).toContainText("Check-in override recorded");
});

test("dashboard refreshes check-in counts when a WebSocket update arrives", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "wedding_session",
      value: signSession(),
      url: "http://127.0.0.1:3000",
    },
  ]);
  let updateDelivered = false;
  await page.routeWebSocket(
    "ws://localhost:4000/api/v1/projects/project-1/live",
    (socket) => {
      socket.send(JSON.stringify({ type: "authenticated" }));
      setTimeout(() => {
        updateDelivered = true;
        socket.send(JSON.stringify({ type: "checkin-updated" }));
      }, 100);
    },
  );
  await page.route(
    "**/api/v1/projects/project-1/checkin/stats",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          totalGuests: 1,
          checkedIn: updateDelivered ? 1 : 0,
          checkedInGuests: updateDelivered ? 1 : 0,
          pending: updateDelivered ? 0 : 1,
          duplicatesRejected: 0,
          overrides: 0,
        }),
      });
    },
  );
  await page.route("**/api/v1/projects/project-1/guests*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ guests: [] }),
    });
  });

  await page.goto("/dashboard");
  await expect(
    page.getByRole("status", { name: "Dashboard update mode" }),
  ).toHaveText("Live updates");
  await expect(page.getByTestId("checked-in-guests")).toHaveText("1");
});
