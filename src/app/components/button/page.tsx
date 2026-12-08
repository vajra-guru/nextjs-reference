import * as stylex from "@stylexjs/stylex";
import { Button } from "../../../components/button";
import { ReferencePage } from "../../reference-page";

export const metadata = { title: "Button" };

const styles = stylex.create({
  form: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "end",
    gap: 12,
    marginBlock: 24,
  },
  label: { display: "grid", gap: 4 },
  input: { font: "inherit", padding: 8, maxWidth: "100%" },
});

export default function ButtonPage() {
  return (
    <ReferencePage title="Button">
      <p>
        Button
        沿用原生按鈕的焦點與鍵盤操作。試著輸入文字，再按下「清除」重設欄位。
      </p>
      <form {...stylex.props(styles.form)}>
        <label {...stylex.props(styles.label)}>
          範例文字
          <textarea rows={1} {...stylex.props(styles.input)} />
        </label>
        <Button type="reset">清除</Button>
      </form>
      <code>{'<Button type="reset">清除</Button>'}</code>
    </ReferencePage>
  );
}
