import { expect, test } from "@playwright/test";

test("search handles no results, navigates by keyboard, and resets the demo form", async ({
  page,
}) => {
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "瀏覽頁面" }).click();

  const search = page.getByRole("combobox", { name: "搜尋所有頁面" });
  await expect(search).toBeFocused();
  await search.fill("no-such-page");
  await expect(page.getByRole("status")).toHaveText("找不到符合的頁面");
  await search.fill("button");
  await search.press("ArrowDown");
  await search.press("Enter");

  await expect(page).toHaveURL(/\/components\/button\/?$/);
  await expect(
    page.getByRole("heading", { name: "Button", level: 1 }),
  ).toBeVisible();
  await expect(search).toBeHidden();
  await expect(
    page.getByRole("navigation", { name: "主要導覽" }).getByRole("button", {
      name: "Button",
    }),
  ).toBeVisible();

  const input = page.getByRole("textbox", { name: "範例文字" });
  await input.fill("Hello, starter");
  await page.getByRole("button", { name: "清除", exact: true }).click();
  await expect(input).toHaveValue("");
  expect(runtimeErrors).toEqual([]);
});

test("submenu supports navigation and Escape returns focus before closing", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "瀏覽頁面" });
  const search = page.getByRole("combobox", { name: "搜尋所有頁面" });
  const childSearch = page.getByRole("combobox", { name: "搜尋 Components" });

  await trigger.click();
  await page.getByRole("option", { name: "Components", exact: true }).click();
  await expect(childSearch).toBeFocused();
  await childSearch.press("Escape");
  await expect(childSearch).toBeHidden();
  await expect(search).toBeFocused();
  await search.press("Escape");
  await expect(search).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.press("Enter");
  await search.fill("components");
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(childSearch).toBeFocused();
  await childSearch.press("ArrowDown");
  await childSearch.press("Enter");
  await expect(page).toHaveURL(/\/components\/button\/?$/);
  await expect(
    page.getByRole("heading", { name: "Button", level: 1 }),
  ).toBeVisible();
});

test("Disclosure is reachable by Tab and toggles visible content with Enter and Space", async ({
  page,
}) => {
  await page.goto("/");
  const disclosure = page.getByRole("button", { name: "如何開始客製化？" });
  const content = page.getByText("設定品牌色。", { exact: false });
  await expect(content).toBeHidden();

  for (let step = 0; step < 8; step += 1) {
    await page.keyboard.press("Tab");
    if (
      await disclosure.evaluate((element) => element === document.activeElement)
    ) {
      break;
    }
  }
  await expect(disclosure).toBeFocused();
  await expect(disclosure).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(disclosure).toHaveAttribute("aria-expanded", "true");
  await expect(content).toBeVisible();
  await page.keyboard.press("Space");
  await expect(disclosure).toHaveAttribute("aria-expanded", "false");
  await expect(content).toBeHidden();
});

test("theme selection changes rendered colors and survives reload", async ({
  page,
}) => {
  await page.goto("/");
  const body = page.locator("body");
  const toggle = page.getByRole("button", { name: "切換明暗主題" });
  const lightColor = await body.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  await toggle.click();
  await expect(body).not.toHaveCSS("background-color", lightColor);
  const darkColor = await body.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await page.reload();
  await expect(body).toHaveCSS("background-color", darkColor);
  await toggle.click();
  await expect(body).toHaveCSS("background-color", lightColor);
});

test("content and the expanded menu fit narrow screens and breakpoint boundaries", async ({
  page,
  isMobile,
}, testInfo) => {
  // Allow one part per million for Chromium's fractional-pixel rounding.
  const viewportRatio = 1 - 1e-6;
  await page.goto("/components/button");
  for (const width of [320, 420, 421, 640, 641, 768, 1440]) {
    await test.step(`viewport ${width}px`, async () => {
      await page.setViewportSize({ width, height: 900 });
      const trigger = page
        .getByRole("navigation", { name: "主要導覽" })
        .getByRole("button", { name: "Button" });
      await expect(trigger).toBeInViewport({ ratio: viewportRatio });
      await expect(
        page.getByRole("button", { name: "清除", exact: true }),
      ).toBeInViewport({ ratio: viewportRatio });
      // Mobile layout viewports may themselves expand to accommodate overflow.
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width + 1);

      await trigger.click();
      await page
        .getByRole("option", { name: "Components", exact: true })
        .click();
      const childSearch = page.getByRole("combobox", {
        name: "搜尋 Components",
      });
      await expect(childSearch).toBeInViewport({ ratio: viewportRatio });
      await expect(
        page.getByRole("option", { name: "Button", exact: true }),
      ).toBeInViewport({ ratio: viewportRatio });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width + 1);
      if (isMobile && width === 641) {
        await page.screenshot({
          path: testInfo.outputPath("mobile-menu-641.png"),
          scale: "css",
        });
      }
      await childSearch.press("Escape");
      await page
        .getByRole("combobox", { name: "搜尋所有頁面" })
        .press("Escape");
      await expect(trigger).toBeFocused();
    });
  }
});
