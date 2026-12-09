import { devices, expect, test } from "@playwright/test";

// Guard the mobile popup overflow regression just above its 640px breakpoint.
const viewport = { width: 641, height: 900 };
test.use({ ...devices["Pixel 5"], viewport });

test("mobile submenu stays in bounds and opens Button", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "瀏覽頁面" }).tap();
  await page.getByRole("option", { name: "Components", exact: true }).tap();

  const childSearch = page.getByRole("combobox", { name: "搜尋 Components" });
  await expect(childSearch).toBeFocused();
  await expect(childSearch).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(viewport.width + 1);

  await page.getByRole("option", { name: "Button", exact: true }).tap();
  await expect(
    page.getByRole("heading", { name: "Button", level: 1 }),
  ).toBeVisible();
});
