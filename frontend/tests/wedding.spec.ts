import { expect, test } from "@playwright/test";

test("couple can open the wedding workspace", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /งานแต่งในฝันดิจิทัล/i })).toBeVisible();
  await page.getByRole("link", { name: "เปิดแดชบอร์ด" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบ" })).toBeVisible();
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

    await page.route("**/api/v1/public/projects/project-1/rsvp", async (route) => {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ id: "rsvp-1", isPreview: false }),
      });
    });
  });

  await page.goto("/w/project-1");

  await expect(page.getByRole("button", { name: "Open wedding invitation" })).toBeVisible();
  await page.getByRole("button", { name: "Open wedding invitation" }).click();
  await expect(page.getByRole("heading", { name: "Aom & Polawat" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Replay envelope" })).toBeVisible();
  await page.getByLabel("Guest name").fill("Guest One");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit RSVP" }).click();
  await expect(page.getByRole("status")).toContainText("RSVP submitted");
});
