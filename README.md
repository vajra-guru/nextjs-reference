# Next.js Reference

可重用的品牌官網起始專案。首頁採用 Next.js App Router 與 React Server Components，導覽列在用戶端標示目前頁面，展開式說明使用 Ariakit Disclosure。

## 本機開發

使用 Node.js 22.13 或以上版本與 npm。

```sh
npm ci
npm run dev
```

開啟 [localhost:3000](http://localhost:3000)。

## 開始客製化

- 共用導覽在 `src/app/site-header.tsx`，分類與子頁定義在 `src/app/navigation.ts`。Components 子選單與元件索引共用這份清單，搜尋可直接找到 Button 示範頁。右側可切換明暗主題，預設跟隨系統，手動選擇會儲存在瀏覽器。Tech Stack、Components、Patterns 與 Architecture 各有獨立路由。
- 在 `src/app/page.tsx` 修改首頁內容，在 `src/app/layout.tsx` 設定語言、標題與描述。
- 在 `src/styles/tokens.stylex.ts` 修改具型別的品牌色與間距。元件樣式與元件放在一起，透過 `stylex.props` 套用。
- 在需要特殊選擇器時，可直接於元件旁新增並匯入 `*.module.css`。
- 需要瀏覽器互動的元件可參考 `src/app/start-guide.tsx`。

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

## GitHub Pages

展示站發布在 [GitHub Pages](https://vajra-guru.github.io/nextjs-reference/)。Pull request 會執行格式、lint、型別檢查與靜態建置。推送至 `main` 後，GitHub Actions 會部署同一次建置的 `out/`。也可從 Actions 手動重跑 `main` 的 GitHub Pages workflow。

新 repo 初次啟用時，在 Settings → Pages → Build and deployment 將 Source 設成 GitHub Actions。Workflow 從 repo 名稱取得展示站的子路徑。若使用自訂網域的根路徑，將 workflow 的 `PAGES_BASE_PATH` 設為空字串。

在本機重現展示站建置：

```sh
PAGES_BASE_PATH=/nextjs-reference npm run build
```

平時直接執行 `npm run build` 會建立可搭配 `npm start` 使用的 Next.js 站點。
