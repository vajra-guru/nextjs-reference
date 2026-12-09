// Temporary review evidence only. Do not merge this file into the starter.
import { expect, test, type Locator, type Page } from "@playwright/test";

type Diagnostics = { consoleErrors: string[]; warnings: string[]; pageErrors: string[] };
const diagnostics = new WeakMap<Page, Diagnostics>();

test.beforeEach(({ page }) => {
  const messages: Diagnostics = { consoleErrors: [], warnings: [], pageErrors: [] };
  diagnostics.set(page, messages);
  page.on("console", (message) => {
    if (message.type() === "error") messages.consoleErrors.push(message.text());
    if (message.type() === "warning") messages.warnings.push(message.text());
  });
  page.on("pageerror", (error) => messages.pageErrors.push(error.message));
});

test.afterEach(async ({ page }, testInfo) => {
  const messages = diagnostics.get(page)!;
  await testInfo.attach("runtime-diagnostics", {
    body: JSON.stringify(messages, null, 2),
    contentType: "application/json",
  });
  expect(messages.consoleErrors, "browser console errors").toEqual([]);
  expect(messages.pageErrors, "uncaught application errors").toEqual([]);
});

async function tabTo(page: Page, control: Locator) {
  for (let count = 0; count < 12; count++) {
    await page.keyboard.press("Tab");
    if (await control.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(control).toBeFocused();
  expect(await control.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
}

test("capture filled Button keyboard focus in both themes", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const target of [
      { path: "/", name: "如何開始客製化？", label: "home-disclosure" },
      { path: "/components/button", name: "清除", label: "button-reset" },
    ]) {
      await page.goto(target.path);
      const button = page.getByRole("button", { name: target.name, exact: true });
      await tabTo(page, button);
      await expect(button).toBeInViewport();
      await expect(button).toHaveCSS("outline-style", "solid");
      const focus = await button.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          color: style.outlineColor,
          width: parseFloat(style.outlineWidth),
          offset: parseFloat(style.outlineOffset),
          background: getComputedStyle(document.body).backgroundColor,
        };
      });
      expect(focus.width).toBeGreaterThanOrEqual(3);
      expect(focus.offset).toBeGreaterThanOrEqual(4);
      expect(focus.color).not.toBe(focus.background);
      await testInfo.attach(`focus-${colorScheme}-${target.label}`, {
        body: JSON.stringify(focus, null, 2),
        contentType: "application/json",
      });
      await page.screenshot({
        path: testInfo.outputPath(`focus-${colorScheme}-${target.label}.png`),
        fullPage: true,
      });
    }
  }
});

for (const width of [1440, 641, 390, 320]) {
  test.describe(`submenu at ${width}px`, () => {
    const touch = width <= 641;
    const viewport = { width, height: width === 1440 || width === 641 ? 900 : 844 };
    test.use({ viewport, hasTouch: touch, isMobile: touch, colorScheme: "light" });

    test("return, keyboard actions, overview and visual bounds", async ({ page }, testInfo) => {
      const activate = (control: Locator) => touch ? control.tap() : control.click();
      await page.goto("/");
      const disclosure = page.getByRole("button", { name: "瀏覽頁面", exact: true });
      const components = page.getByRole("option", { name: "Components", exact: true });
      const rootSearch = page.getByRole("combobox", { name: "搜尋所有頁面" });
      const childSearch = page.getByRole("combobox", { name: "搜尋 Components" });
      const back = page.getByRole("button", { name: "返回所有頁面" });
      const overview = page.getByRole("link", { name: "Components 總覽" });

      await activate(disclosure);
      await expect(rootSearch).toBeFocused();
      await activate(components);
      await expect(childSearch).toBeFocused();
      if (width <= 640) await expect(rootSearch).toBeHidden();
      else await expect(rootSearch).toBeVisible();

      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width + 1);
      for (const control of [childSearch, back, overview]) {
        await expect(control).toBeVisible();
        const box = await control.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(-1);
        expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
        expect(box!.y).toBeGreaterThanOrEqual(-1);
        expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
      }
      await page.screenshot({ path: testInfo.outputPath(`submenu-${width}-light.png`), fullPage: true });
      if (width === 390 || width === 1440) {
        await page.emulateMedia({ colorScheme: "dark" });
        await page.screenshot({ path: testInfo.outputPath(`submenu-${width}-dark.png`), fullPage: true });
        await page.emulateMedia({ colorScheme: "light" });
      }

      await activate(back);
      await expect(rootSearch).toBeFocused();
      await expect(childSearch).toBeHidden();

      await activate(components);
      await expect(childSearch).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(overview).toBeFocused();
      await page.screenshot({ path: testInfo.outputPath(`submenu-${width}-overview-focus.png`), fullPage: true });
      await page.keyboard.press("Shift+Tab");
      await expect(back).toBeFocused();
      await page.screenshot({ path: testInfo.outputPath(`submenu-${width}-back-focus.png`), fullPage: true });
      await page.keyboard.press("Enter");
      await expect(rootSearch).toBeFocused();
      await expect(childSearch).toBeHidden();

      await activate(components);
      await expect(childSearch).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(rootSearch).toBeFocused();
      await expect(childSearch).toBeHidden();
      await page.keyboard.press("Escape");
      await expect(rootSearch).toBeHidden();
      await expect(disclosure).toBeFocused();

      await activate(disclosure);
      await activate(components);
      await activate(overview);
      await expect(page).toHaveURL(/\/components\/?$/);
      await expect(page.getByRole("heading", { name: "Components", level: 1 })).toBeVisible();
      await expect(childSearch).toBeHidden();
      await expect(page.getByRole("button", { name: "Components", exact: true }))
        .toHaveAttribute("aria-expanded", "false");
      await page.screenshot({ path: testInfo.outputPath(`overview-${width}.png`), fullPage: true });
    });
  });
}
