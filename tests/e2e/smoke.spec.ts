import { devices, expect, test } from "@playwright/test";

// Guard the mobile popup overflow regression just above its 640px breakpoint.
const viewport = { width: 641, height: 900 };
const { defaultBrowserType, ...phone } = devices["Pixel 5"];
test.use({ defaultBrowserType });

test.describe("mobile navigation", () => {
  test.use({ ...phone, viewport });

  test("submenu stays in bounds, returns and opens its pages", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "瀏覽頁面" }).tap();
    const components = page.getByRole("option", {
      name: "Components",
      exact: true,
    });
    await components.tap();

    const rootSearch = page.getByRole("combobox", { name: "搜尋所有頁面" });
    const childSearch = page.getByRole("combobox", { name: "搜尋 Components" });
    await expect(childSearch).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(viewport.width + 1);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(rootSearch).toBeHidden();
    await page.getByRole("button", { name: "返回所有頁面" }).tap();
    await expect(rootSearch).toBeFocused();
    await expect(childSearch).toBeHidden();

    await components.tap();
    await childSearch.press("Escape");
    await expect(rootSearch).toBeFocused();
    await components.tap();
    await page.getByRole("option", { name: "Button", exact: true }).tap();
    await expect(
      page.getByRole("heading", { name: "Button", level: 1 }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Button", exact: true }).tap();
    await components.tap();
    await page.getByRole("link", { name: "Components 總覽" }).tap();
    await expect(
      page.getByRole("heading", { name: "Components", level: 1 }),
    ).toBeVisible();
    await expect(childSearch).toBeHidden();
  });
});

test("filled buttons have visible keyboard focus in both themes", async ({
  page,
}) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const [path, name] of [
      ["/", "如何開始客製化？"],
      ["/components/button", "清除"],
    ]) {
      await page.goto(path);
      const button = page.getByRole("button", { name, exact: true });
      for (let tabs = 0; tabs < 8; tabs++) {
        await page.keyboard.press("Tab");
        if (await button.evaluate((el) => el === document.activeElement)) break;
      }
      await expect(button).toBeFocused();
      await expect(button).toBeInViewport();
      await expect(button).toHaveCSS("outline-style", "solid");
      const focus = await button.evaluate((el) => ({
        width: parseFloat(getComputedStyle(el).outlineWidth),
        color: getComputedStyle(el).outlineColor,
        background: getComputedStyle(document.body).backgroundColor,
      }));
      expect(focus.width).toBeGreaterThan(0);
      expect(focus.color).not.toBe(focus.background);
    }
  }
});
