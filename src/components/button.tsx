import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { tokens } from "../styles/tokens.stylex";

const styles = stylex.create({
  button: {
    backgroundColor: tokens.accent,
    color: tokens.paper,
    outlineColor: tokens.ink,
    borderWidth: 0,
    borderRadius: 4,
    paddingBlock: 12,
    paddingInline: 20,
    cursor: "pointer",
  },
});

export function Button({
  type = "button",
  className,
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={[stylex.props(styles.button).className, className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
