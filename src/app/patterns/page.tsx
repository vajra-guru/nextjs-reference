import { StartGuide } from "../start-guide";
import { ReferencePage } from "../reference-page";

export const metadata = { title: "Patterns" };
export default function PatternsPage() {
  return (
    <ReferencePage title="Patterns">
      <h2>展開式說明</h2>
      <p>
        將補充內容收在標題按鈕下方，讓讀者依需要展開。以下是首頁使用的操作說明。
      </p>
      <section aria-label="操作範例">
        <StartGuide />
      </section>
    </ReferencePage>
  );
}
