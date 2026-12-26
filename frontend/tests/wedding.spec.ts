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

test("couple can import a CSV guest list with quoted fields", async ({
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
  await page.route(
    "**/api/v1/projects/project-1/guests/import",
    async (route) => {
      const body = route.request().postDataJSON();
      expect(body.guests[0]).toMatchObject({
        name: "Guest, One",
        phone: "0812345678",
        category: "Family",
      });
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ imported: 1, conflicts: [] }),
      });
    },
  );
  await page.route("**/api/v1/projects/project-1/guests**", async (route) => {
    if (route.request().method() !== "GET") {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        guests: [
          {
            id: "guest-1",
            name: "Guest, One",
            phone: "0812345678",
            category: "Family",
            attendanceStatus: "PENDING",
          },
        ],
      }),
    });
  });

  await page.goto("/dashboard");
  await page.getByLabel("Import guests from CSV").setInputFiles({
    name: "guests.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      'name,phone,category,attendance status\r\n"Guest, One",0812345678,Family,PENDING\r\n',
    ),
  });

  await expect(page.locator(".guest-import-status")).toHaveText(
    "Imported 1 guests. 0 rows need review.",
  );
  await expect(page.getByText("Guest, One")).toBeVisible();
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

test("couple can preview live wedding edits in mobile, tablet, and desktop modes", async ({
  page,
  context,
}) => {
  const savedConfigurations: Array<{
    couple?: { brideName?: string };
    theme?: { primaryColor?: string; typography?: string };
    rsvp?: {
      title?: string;
      customQuestions?: Array<{ label: string; required: boolean }>;
    };
  }> = [];
  const previewRSVPs: Array<{
    guestName?: string;
    phone?: string;
    mealPreference?: string;
    customAnswers?: Record<string, string>;
  }> = [];
  await context.addCookies([
    {
      name: "wedding_session",
      value: signSession(),
      url: "http://127.0.0.1:3000",
    },
  ]);
  await page.route(
    "**/api/v1/projects/project-1/configuration",
    async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ configuration: null }),
        });
        return;
      }
      savedConfigurations.push(route.request().postDataJSON());
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ configuration: route.request().postDataJSON() }),
      });
    },
  );
  await page.route("**/api/v1/projects/project-1/envelope", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({ error: { code: "ENVELOPE_NOT_FOUND" } }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ configuration: route.request().postDataJSON() }),
    });
  });
  await page.route("**/api/v1/projects/project-1/previews", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        versions: [
          {
            id: "snapshot-1",
            createdAt: "2026-12-24T09:15:00.000Z",
            expiresAt: "2027-01-23T09:15:00.000Z",
          },
        ],
      }),
    });
  });
  await page.route(
    "**/api/v1/projects/project-1/previews/snapshot-1/restore",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          configuration: {
            couple: { brideName: "Aom", groomName: "Polawat" },
            weddingDate: "2027-02-14",
            theme: { primaryColor: "#C7A86A", typography: "serif" },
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
    },
  );
  await page.route("**/api/v1/projects/project-1/preview", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ token: "preview-token" }),
    });
  });
  await page.route("**/api/v1/preview/preview-token/rsvp", async (route) => {
    previewRSVPs.push(route.request().postDataJSON());
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ isPreview: true }),
    });
  });
  await page.route("**/api/v1/projects/project-1/guests**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ guests: [] }),
    });
  });
  await page.route(
    "**/api/v1/projects/project-1/rsvp-analytics",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          totalInvited: 2,
          totalResponses: 1,
          attending: 1,
          declined: 0,
          pending: 0,
          accompanyingGuests: 1,
          expectedAttendance: 2,
          responseRate: 50,
          checkedIn: 0,
          notCheckedIn: 1,
          categoryBreakdown: [{ category: "Family", count: 1 }],
          dailyResponses: [{ date: "2026-12-24", count: 1 }],
          responseRecords: [
            {
              submittedAt: "2026-12-24T09:00:00.000Z",
              attendanceStatus: "ATTENDING",
              attendeeCount: 2,
              guestCategory: "Family",
              invitationSource: "PUBLIC",
              checkedIn: false,
            },
          ],
        }),
      });
    },
  );
  await page.route(
    "**/api/v1/projects/project-1/checkin/stats",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          totalGuests: 0,
          checkedIn: 0,
          checkedInGuests: 0,
          pending: 0,
          duplicatesRejected: 0,
          overrides: 0,
        }),
      });
    },
  );
  await page.routeWebSocket(
    "ws://localhost:4000/api/v1/projects/project-1/live",
    (socket) => {
      socket.send(JSON.stringify({ type: "authenticated" }));
    },
  );

  await page.goto("/dashboard");
  const simulator = page.getByRole("region", {
    name: "Wedding preview simulator",
  });
  const canvas = simulator.getByTestId("preview-canvas");

  await expect(
    page.getByRole("heading", { name: "RSVP analytics" }),
  ).toBeVisible();
  await expect(page.getByText("50%", { exact: true })).toBeVisible();
  await expect(page.getByText("PUBLIC", { exact: true })).toBeVisible();
  await expect(canvas).toHaveAttribute("data-device", "mobile");
  await expect(canvas).toHaveAttribute("data-mobile-preset", "iphone");
  await page.getByLabel("Mobile device preset").selectOption("android");
  await expect(canvas).toHaveAttribute("data-mobile-preset", "android");
  await page.getByLabel("Mobile device preset").selectOption("custom");
  await page.getByLabel("Custom viewport width (px)").fill("412");
  await expect(canvas).toHaveAttribute("style", /--preview-width: 412px/);
  await page.getByLabel("Bride").fill("Mia");
  await page.getByLabel("Invitation theme color").fill("#884422");
  await page.getByLabel("Invitation typography").selectOption("sans-serif");
  await expect(simulator.getByText("Mia & Polawat")).toBeVisible();
  await expect(simulator.locator(".wedding-renderer")).toHaveCSS(
    "font-family",
    "Arial, sans-serif",
  );

  await simulator.getByRole("button", { name: "Tablet preview" }).click();
  await expect(canvas).toHaveAttribute("data-device", "tablet");
  await simulator.getByRole("button", { name: "Desktop preview" }).click();
  await expect(canvas).toHaveAttribute("data-device", "desktop");
  await simulator.getByRole("button", { name: "Fullscreen preview" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.fullscreenElement?.classList.contains("preview-frame"),
      ),
    )
    .toBe(true);
  await expect(
    simulator.getByRole("button", { name: "Exit fullscreen preview" }).last(),
  ).toBeVisible();
  await simulator
    .getByRole("button", { name: "Exit fullscreen preview" })
    .last()
    .click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  await expect(
    simulator.getByRole("button", { name: "Fullscreen preview" }),
  ).toBeVisible();

  await expect(page.locator(".actions [role='status']")).toHaveText("Saved");
  expect(
    savedConfigurations.some(
      (configuration) =>
        configuration.couple?.brideName === "Mia" &&
        configuration.theme?.primaryColor === "#884422" &&
        configuration.theme.typography === "sans-serif",
    ),
  ).toBe(true);
  await page.getByLabel("Preview history").selectOption("snapshot-1");
  await simulator
    .getByRole("button", { name: "Restore selected version" })
    .click();
  await expect(page.getByLabel("Bride")).toHaveValue("Aom");
  await expect(simulator.getByText("Aom & Polawat")).toBeVisible();

  await page.getByLabel("RSVP form title").fill("Celebrate with us");
  await page.getByLabel("Welcome message").fill("We hope you can join us.");
  await page.getByLabel("Phone number", { exact: true }).check();
  await page.getByLabel("Meal preference").check();
  await page.getByLabel("Add a custom question").fill("Favorite song");
  await page.getByLabel("Required", { exact: true }).check();
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.locator(".actions [role='status']")).toHaveText("Saved");
  expect(
    savedConfigurations.some(
      (configuration) =>
        configuration.rsvp?.title === "Celebrate with us" &&
        configuration.rsvp.customQuestions?.some(
          (question) => question.label === "Favorite song" && question.required,
        ),
    ),
  ).toBe(true);

  await page.getByRole("button", { name: "Open preview" }).click();
  await expect(page.getByRole("link", { name: "Preview link" })).toBeVisible();
  await simulator
    .getByRole("button", { name: "ทดลองเข้าชมในมุมมองของแขก" })
    .click();
  await simulator
    .getByRole("button", { name: "Open wedding invitation" })
    .click();
  await expect(
    simulator.getByRole("heading", { name: "Celebrate with us" }),
  ).toBeVisible();
  await simulator.getByLabel("Guest name", { exact: true }).fill("Test guest");
  await simulator.getByLabel("Phone number").fill("0812345678");
  await simulator.getByLabel("Meal preference").fill("Vegetarian");
  await simulator.getByLabel("Favorite song").fill("First dance");
  await simulator
    .getByLabel("I consent to use of my RSVP details for wedding planning.")
    .check();
  await simulator.getByRole("button", { name: "Submit RSVP" }).click();
  await expect(simulator.getByRole("status")).toHaveText(
    "Test RSVP saved only in preview",
  );
  expect(previewRSVPs).toHaveLength(1);
  expect(previewRSVPs[0]).toMatchObject({
    guestName: "Test guest",
    phone: "0812345678",
    mealPreference: "Vegetarian",
  });
  expect(Object.values(previewRSVPs[0]?.customAnswers ?? {})).toContain(
    "First dance",
  );
  await simulator.getByRole("button", { name: "Refresh preview" }).click();
  await expect(
    simulator.getByRole("button", { name: "Open wedding invitation" }),
  ).toBeVisible();
});
