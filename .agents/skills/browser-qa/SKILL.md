---

name: browser-qa
description: Validate user-facing changes through real browser interaction, using agent-browser CLI by default. Use for UI acceptance, exploratory testing, keyboard and focus checks, responsive web design (RWD), visual verification and reproducing frontend bugs after changes to pages, navigation, components or styles.
---

# Browser QA

## Prepare only what the task needs

1. Derive a short set of journeys and observable outcomes from the request, diff and affected consumers. Include relevant negative/empty/error states; avoid testing unrelated features.
2. Read the browser setup in [README.md](../../../README.md). Default to the pinned local CLI through `npm run browser -- ...`; load its version-matched guide once with `npm run browser -- skills get core`. If unavailable, use an available browser tool that meets the same candidate, interaction and evidence requirements. The CLI examples below are tool-specific; load command help/references only as needed.
3. Reuse a server only after verifying its checkout and URL. Otherwise start this checkout with `npm run dev`; use a fresh production build when validating build/deployment behavior. Record the actual URL, build mode and revision/working-tree state. Never mistake the deployed site for an uncommitted candidate.
4. Use local test data and isolated browser state for each task and parallel QA worker. With agent-browser, choose a task-specific `--session` and pass it on every command; use equivalent isolation with other tools. Preserve state only when testing persistence.

## Exercise the real user journey

Use browser clicks, typing, scrolling and keyboard input. For QA, do not substitute WebMCP, HTTP replay, direct API calls, DOM-triggered clicks or application-state mutation for user actions. Read-only DOM evaluation is useful for measurements and diagnosis.

```sh
npm run browser -- --session qa-task open http://localhost:3000
npm run browser -- --session qa-task snapshot -i
```

Replace `qa-task` and the URL with the task's session and verified server. Act on refs returned by the current snapshot; quote refs such as `"@e3"` for PowerShell. Re-snapshot after navigation or meaningful UI changes. Prefer role/label locators when a ref is unavailable.

- Compare the observed result with the expected URL, visible content or control state after each meaningful action. A successful click command is not a passing test.
- `snapshot -i` omits noninteractive text. Use a scoped compact snapshot (for example `snapshot -c -s "main"`) or targeted reads to verify content, success messages and empty states.
- Wait for the expected element/text/URL instead of fixed sleeps or generic network-idle waits.
- Test Tab/Shift+Tab reachability and visible focus; exercise Enter/Space, arrows and Escape where the widget supports them. Verify overlay dismissal and focus return.
- Inspect `console` and `errors`, including initial-load failures. Use targeted network diagnostics only to investigate a concrete failure. Distinguish pre-existing issues from regressions.

## Verify responsive layouts visually

Exercise affected journeys at desktop and phone widths, including open menus/dialogs and validation states. Start with 1440×900 and 390×844; include 320px and an intermediate width for layout changes. Inspect the actual CSS breakpoints and check both sides when responsive behavior changes.

For typography or layout changes, also check content resilience:

- Use representative content lengths, including long headings, labels, URLs and validation messages where relevant. Check the languages the product supports. Keep required content readable; fix the cause of clipping instead of masking it with page-level overflow hiding. Preserve intentional local scrolling when the content needs it.
- Verify text enlargement or browser zoom up to 200% without losing content or functionality. Record the actual method and level tested; viewport resizing alone does not establish zoom coverage.
- Where sticky or fixed UI is present, scroll and navigate by keyboard through the affected journey. Keep focused controls visible and reachable, and check that visual rearrangement preserves a meaningful reading and focus order.

References: W3C guidance on [Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

```sh
npm run browser -- --session qa-task set viewport 390 844
npm run browser -- --session qa-task snapshot -i
npm run browser -- --session qa-task screenshot artifacts/browser-qa/mobile.png
npm run browser -- --session qa-task eval "({viewport: innerWidth, page: document.documentElement.scrollWidth})"
```

Create `artifacts/browser-qa/` if needed. Open and inspect representative desktop/phone screenshots for the affected layout; saving a screenshot alone does not verify appearance. Check page overflow, clipping, overlap, wrapping, readable content, reachable controls, overlay placement and visible focus. A width measurement alone cannot establish visual quality. Capture relevant changed states rather than every click. These are temporary inspection aids; retain or upload them when a finding or review handoff needs evidence. Routine success screenshots and visual baselines are not required CI steps.

Resize within a journey when layout transitions matter. Viewport resizing does not emulate touch or Safari; use a separate device-emulated session for touch-specific behavior and report the exact browser/emulation tested. Do not claim real-device or full accessibility coverage from this pass.

## Fix, retain and report

- During implementation, fix in-scope defects and repeat the failing journey plus affected checks. In review-only work, return reproducible findings. Record setup blockers as unverified coverage, never as passes.
- Retain valuable repeatable journeys or bug regressions in `tests/e2e/` using Playwright Test; keep the starter example replaceable as the product changes. Run affected tests against a fresh build. Passing the small CI smoke does not replace task-specific functional, keyboard or RWD acceptance.
- Keep screenshots and diagnostics under ignored `artifacts/browser-qa/`; keep browser state and credentials out of Git. Close only this task's session and stop only servers it started.
- Report the actual tool, tested candidate/URL, journeys, expected vs actual results, browser/viewports, inspected screenshots, runtime issues, fixes/retests and remaining gaps. Reuse the PR/delivery summary; no separate QA registry is needed.
