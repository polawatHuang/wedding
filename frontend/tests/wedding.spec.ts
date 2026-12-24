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
