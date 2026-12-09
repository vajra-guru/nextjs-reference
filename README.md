# Next.js Reference

供 AI agent 與開發者共用的品牌官網起始專案。以 Next.js、Ariakit、StyleX 的實作範例，搭配按需載入的 review／browser QA Skills 與少量 E2E 測試，支援實作、操作驗證、修正與交付。

## 本機開發

使用 Node.js 22.13 或以上版本與 npm。

```sh
npm ci
npm run dev
```

開啟 [localhost:3000](http://localhost:3000)。

## 開始客製化

新增或修改元件前，閱讀[元件實作規範](docs/components.md)：依需求選擇原生 HTML／Ariakit、保留 props 與 ref 的組合能力、明確管理狀態，並遵循 StyleX 樣式合併與覆寫契約。指南連到現有實作與官方文件，供開發者與 agent 共用。

調整路由、Server／Client 資料流、快取、metadata、資源或部署時，閱讀 [Next.js 實作規範](docs/nextjs.md) 的相關段落。先核對已安裝版本與部署模式，再決定資料新鮮度、互動邊界與驗證方式；新增表單或後端功能時才套用對應規則。目前設定同時支援 Next.js server 與 GitHub Pages 靜態匯出，並未啟用 Cache Components。

- 共用導覽在 `src/app/site-header.tsx`，分類與子頁定義在 `src/app/navigation.ts`。Components 子選單與元件索引共用這份清單，搜尋可直接找到 Button 示範頁；子選單提供返回與總覽入口。右側可切換明暗主題，預設跟隨系統，手動選擇會儲存在瀏覽器。Tech Stack、Components、Patterns 與 Architecture 各有獨立路由。
- 在 `src/app/page.tsx` 修改首頁內容，在 `src/app/layout.tsx` 設定語言、標題與描述。
- 在 `src/styles/tokens.stylex.ts` 修改具型別的品牌色與間距。元件樣式與元件放在一起，透過 `stylex.props` 套用。
- 在需要特殊選擇器時，可直接於元件旁新增並匯入 `*.module.css`。
- 需要瀏覽器互動的元件可參考 `src/app/start-guide.tsx`。

套用到新專案時，一起替換示範頁面、`navigation.ts` 導覽項目與 `tests/e2e/smoke.spec.ts` 的範例流程；依產品的重要行為與已重現缺陷逐步增加測試。更新相關說明，避免為了保留示範測試而保留不需要的功能。GitHub Pages 是此 reference 的展示部署，改用其他平台時可調整或移除該部署段落。

## 驗證與建置

```sh
npm run format:check
npm run verify
npm run build
npm start
```

開發環境執行 `npm ci` 時會安裝 Husky hook。提交前，lint-staged 會將暫存檔案的 Biome 格式修正加入同一次提交，再執行全專案 Biome lint 與 TypeScript 型別檢查。任一檢查失敗會中止提交。也可以用 `npm run verify` 手動執行這兩項檢查。

Biome 負責 lint 與格式化。執行 `npm run format` 可直接套用格式。

開發與正式建置均使用 Turbopack。StyleX 透過 Babel 轉換元件樣式，並由 PostCSS 產生 CSS。詳見 [StyleX 的 Next.js 整合文件](https://stylexjs.com/docs/learn/installation/nextjs/)。

## React Compiler

一般建置與 GitHub Pages 匯出都由 `next.config.mjs` 的 `reactCompiler: true` 啟用 React Compiler。Next.js 載入 `babel-plugin-react-compiler`，React 19 提供 runtime。Compiler 採預設的 `infer` 模式，辨識符合慣例的元件與自訂 Hook，在用戶端重新渲染時重用計算結果、回呼或 JSX。頁面與 layout 繼續使用 Server Components，需要瀏覽器互動時才建立 Client Component。[Next.js 設定](https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler) · [React 推斷模式](https://react.dev/reference/react-compiler/compilationMode)

- **寫新功能**時，可參考 `MenuPane`。它在 render 直接依 `query` 和頁面清單篩選結果，並將 inline handler 傳給選項。新增搜尋條件時沿用這個寫法即可。這類計算只讀取 props 和 state，像移動焦點這類副作用則放在觸發操作的事件處理函式。[導覽元件](src/app/site-header.tsx) · [Rules of React](https://react.dev/reference/rules)
- **需要手動 memo 時**，先找出發生延遲的互動，用 React DevTools Profiler 比較前後差異。如果目的是避免 Effect 反覆訂閱，優先在 Effect 內建立訂閱參數，並完整列出真正影響訂閱的依賴。既有的 `useMemo`、`useCallback` 或 `memo` 可以保留，移除前要重測其使用者的行為。[React 對手動 memo 的建議](https://react.dev/learn/react-compiler/introduction#what-should-i-do-about-usememo-usecallback-and-reactmemo)
- **驗證或排錯時**，執行 `npm run verify` 查看 Biome 的 `useReactCompiler` 診斷。Compiler 可能略過個別元件，因此要確認某個元件有被最佳化，可在 `npm run dev` 的 React DevTools Components 面板找該元件的 **Memo ✨**，或檢查該元件的 client build 輸出是否有 memo cache。遇到可重現的行為差異時，可暫時在該函式開頭加 `"use no memo"` 重跑原操作，定位原因、修正後移除並重測。[Biome 規則](https://biomejs.dev/linter/rules/use-react-compiler/) · [驗證安裝](https://react.dev/learn/react-compiler/installation#verify-your-setup) · [React 排錯流程](https://react.dev/learn/react-compiler/debugging)

## Agent 開發與瀏覽器驗證

[AGENTS.md](AGENTS.md) 保留共通原則與入口；專案 Skills 放在 `.agents/skills/`，只有相關任務才需要載入：

- [frontend-review](.agents/skills/frontend-review/SKILL.md)：依 diff 與直接使用者檢查正確性、架構與責任是否清晰、命名與資料流是否易讀、修改成本及可移除的複雜度；重要變更使用獨立 review。
- [browser-qa](.agents/skills/browser-qa/SKILL.md)：預設用 agent-browser 實際操作 UI，檢查鍵盤、焦點、可觀察結果與 RWD；工具不可用時可採用等價的瀏覽器工具，維持相同驗收與證據要求。

CLI 版本已固定在 devDependencies 與 lockfile。`npm ci` 後，首次使用時下載瀏覽器：

```sh
npm run browser -- install
```

Linux 若缺少系統函式庫，使用 `npm run browser -- install --with-deps`。啟動 `npm run dev` 後，在另一個終端操作：

```sh
npm run browser -- skills get core
npm run browser -- --session qa-example open http://localhost:3000
npm run browser -- --session qa-example snapshot -i
npm run browser -- --session qa-example set viewport 390 844
npm run browser -- --session qa-example close
```

每個任務使用不同 session，必要時加上 `--headed` 觀看操作。Skills 內定義了實際驗收與 RWD 步驟；操作成功不等於行為通過。視覺檢查要打開截圖確認，暫存於不納入 Git 的 `artifacts/browser-qa/`；需要說明問題或交付 review 證據時再保留／上傳。上述 npm 指令可用於 PowerShell、macOS 與 Linux；PowerShell 操作 snapshot ref 時請加引號，例如 `"@e3"`。

CLI 的 `skills get core` 提供與已安裝版本相符的操作說明，因此不需要另裝全域 CLI、MCP 或複製上游 Skill。功能探索使用 agent-browser；已確立的重要流程交給 Playwright Test 重複執行。

## 最小 E2E 範例

`tests/e2e/smoke.spec.ts` 保留兩個可替換的回歸案例：手機導覽在 641px 檢查選單溢位，再切到 390px 驗證返回、Escape 與子頁／總覽導覽；另一個案例以鍵盤確認共用 Button 的明暗主題焦點外框。手機流程使用 Pixel 5 的 Chromium 模擬設定。沒有裝置矩陣或固定成功截圖；這些案例不代表完整功能、RWD、Safari、真機或無障礙覆蓋。

首次安裝 Playwright 的 Chromium，然後建置並測試：

```sh
npm exec -- playwright install chromium
npm run build
npm run test:e2e
```

Playwright 自行啟動 `127.0.0.1:3100` 的 production server，結束後關閉；不需先執行 `npm start`，也不會重用其他 server。程式變更後先重新建置。這組測試使用一般 Next.js build，執行時不要設定 `PAGES_BASE_PATH`。

失敗時的 screenshot／trace 存在 `test-results/`；可用 `npm exec -- playwright show-trace <trace.zip 路徑>` 檢查操作紀錄。UI 變更仍由 agent 依 [browser-qa](.agents/skills/browser-qa/SKILL.md) 驗收相關功能、鍵盤操作與桌面／手機版面，之後只把值得重複執行的流程加入測試。

## GitHub Pages

展示站發布在 [GitHub Pages](https://vajra-guru.github.io/nextjs-reference/)。Pull request 會執行格式、lint、型別檢查、production build 與 Playwright 回歸案例，再建置帶子路徑的靜態展示站。agent-browser 用於 agent 開發時的任務驗收，CI 不再重複執行相同的操作腳本。同一 ref 的 workflow 共用 concurrency，將建置與部署一起排隊，避免重疊建置先後完成造成的部署順序問題。

瀏覽器測試目前驗證一般 production server；GitHub Pages export 另外做建置檢查。涉及 `basePath` 或部署路徑時，仍需對該 export 做瀏覽器驗證。推送至 `main` 後，GitHub Actions 只在上述檢查通過後部署 `out/`；只有 E2E 失敗時才上傳 `test-results/` 診斷檔，保留七天。成功執行不固定保存桌面／手機截圖。也可從 Actions 手動重跑 `main` 的 GitHub Pages workflow。

新 repo 初次啟用時，在 Settings → Pages → Build and deployment 將 Source 設成 GitHub Actions。Workflow 從 repo 名稱取得展示站的子路徑。若使用自訂網域的根路徑，將 workflow 的 `PAGES_BASE_PATH` 設為空字串。

在本機重現展示站建置：

```sh
PAGES_BASE_PATH=/nextjs-reference npm run build
```

平時直接執行 `npm run build` 會建立可搭配 `npm start` 使用的 Next.js 站點。
