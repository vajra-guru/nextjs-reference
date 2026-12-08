import { ReferencePage } from "../reference-page";

export const metadata = { title: "Architecture" };
export default function ArchitecturePage() {
  return (
    <ReferencePage title="Architecture">
      <h2>路由組合頁面</h2>
      <p>
        <code>src/app/layout.tsx</code> 放置共用導覽，每個路由的{" "}
        <code>page.tsx</code>{" "}
        組合自己的內容。新增品牌頁時，從該路由開始；只有需要不同頁框的頁面群組才另設
        layout。
      </p>
      <h2>讓互動集中在使用處</h2>
      <p>
        內容頁使用 Server Component。導覽中的 SiteHeader
        讀取目前路徑來標記當前頁面；StartGuide
        管理展開與收合。這兩處各自形成小型 Client Component。
      </p>
      <h2>依共用需求放置程式</h2>
      <p>
        單頁專用的內容靠近路由。Button 同時用於元件示範與 Disclosure，因此放在{" "}
        <code>src/components/button.tsx</code>。品牌色與間距由{" "}
        <code>src/styles/tokens.stylex.ts</code> 統一管理。
      </p>
      <h2>何時拆出功能模組</h2>
      <p>
        當多個路由共用同一套業務規則，例如聯絡頁和活動頁共用表單驗證與送出流程，再將相關程式集中到同一個
        feature，讓頁面只需組合功能入口。
      </p>
    </ReferencePage>
  );
}
