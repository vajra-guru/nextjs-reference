import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { tokens } from "../styles/tokens.stylex";

const styles = stylex.create({
  main: {
    maxWidth: 1080,
    marginInline: "auto",
    paddingInline: tokens.gutter,
    paddingBlock: "clamp(3rem, 8vw, 6rem)",
  },
  title: {
    fontFamily: "Georgia, serif",
    fontSize: "clamp(3rem, 8vw, 6rem)",
    fontWeight: 400,
    letterSpacing: "-0.05em",
    lineHeight: 1.1,
  },
  body: {
    maxWidth: "44rem",
    marginBlockStart: 32,
    borderTop: "1px solid",
    borderColor: tokens.accent,
    paddingBlockStart: 8,
  },
});

export function ReferencePage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main {...stylex.props(styles.main)}>
      <h1 lang="en" {...stylex.props(styles.title)}>
        {title}
      </h1>
      <div {...stylex.props(styles.body)}>{children}</div>
    </main>
  );
}
