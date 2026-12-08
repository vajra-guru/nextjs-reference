# Next.js Reference 開發指引

這是可重用的品牌官網 starter。新增功能時，優先沿用專案既有的元件、樣式與工具。

## 去哪裡改

- 開始或接續工作前，先看 `git status --short` 與相關 diff，辨認並保留使用者已有的修改。
- 首頁內容在 `src/app/page.tsx`，網站語言與預設 metadata 在 `src/app/layout.tsx`。
- 品牌色與共用間距在 `src/styles/tokens.stylex.ts`。
- 動手前先找最接近的既有功能，從使用處沿著 import 看實作。例如要新增展開式說明，可從[首頁](src/app/page.tsx)追到 [StartGuide](src/app/start-guide.tsx)，看頁面如何使用 Ariakit Disclosure 元件。
- 安裝與啟動方式見 [README.md](README.md)，npm 指令以 [package.json](package.json) 為準。涉及 Next.js API 時，查閱已安裝版本在 `node_modules/next/dist/docs/` 中的對應章節。

## 實作時如何取捨

- 優先使用 React、Next.js 與 Web Platform 原生能力。新增依賴或抽象前，先指出目前哪個功能需要它。
- 新增品牌頁時，從該路由的 `page.tsx` 開始。例如 `/about` 可直接在 `src/app/about/page.tsx` 撰寫內容並沿用現有 layout。有多組頁面需要不同頁框時，再考慮用 route groups 組織各自的 layout。
- 單頁專用元件放在該路由旁。當多個路由共用一組行為與資料規則，例如聯絡頁與活動頁共用表單驗證與送出流程，再考慮集中到 `src/features/<功能名稱>/`。
- 頁面與版型預設使用 Server Component。需要事件處理、瀏覽器 API 或互動狀態時，將這部分放進小型 Client Component。
- 優先使用語意化 HTML。需要互動控制項時，沿用 Ariakit 的鍵盤與焦點行為。
- StyleX 樣式與元件放在一起，共用品牌值取自 typed tokens。需要特殊選擇器時，可在元件旁使用 CSS Module。

## 如何驗證

- 依變更範圍選擇檢查。程式碼格式與 lint 使用 `npm run format:check` 和 `npm run lint`；TypeScript 變更使用 `npm run typecheck`；路由、樣式編譯或建置設定有變時，執行 `npm run build`。
- 互動變更要在頁面上操作一次。例如調整 Disclosure 後，用 Tab 聚焦按鈕，確認焦點可見，再用 Enter 或空白鍵展開與收合內容。
- 交付時簡述行為變更、實際執行的檢查與結果，並指出仍待驗證的部分。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
