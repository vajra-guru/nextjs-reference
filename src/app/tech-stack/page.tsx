import { ReferencePage } from "../reference-page";

export const metadata = { title: "Tech Stack" };
export default function StackPage() {
  return (
    <ReferencePage title="Tech Stack">
      <h2>頁面與互動</h2>
      <p>
        Next.js App Router 管理路由與共用版型。React
        負責組合頁面；需要展開與收合的操作說明使用 Ariakit Disclosure 管理狀態。
      </p>
      <h2>樣式</h2>
      <p>
        StyleX 將元件樣式編譯成 CSS。首頁、導覽和按鈕共用具型別的品牌色與間距
        tokens。
      </p>
      <h2>開發工具</h2>
      <p>
        Turbopack 負責開發與正式建置。提交前由 Husky 啟動檢查，lint-staged
        將暫存檔交給 Biome 排版，再執行全專案 lint 與 TypeScript 型別檢查。
      </p>
    </ReferencePage>
  );
}
