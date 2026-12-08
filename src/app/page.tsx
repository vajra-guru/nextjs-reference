import * as stylex from "@stylexjs/stylex";
import { tokens } from "../styles/tokens.stylex";
import { StartGuide } from "./start-guide";

const styles = stylex.create({
  main: {
    maxWidth: 1080,
    marginInline: "auto",
    paddingInline: tokens.gutter,
    paddingBlock: "clamp(4rem, 14vh, 10rem)",
  },
  title: {
    fontFamily: "Georgia, serif",
    fontSize: "clamp(3rem, 10vw, 8rem)",
    fontWeight: 400,
    letterSpacing: "-0.055em",
    lineHeight: 1.05,
  },
  intro: {
    borderTopColor: tokens.accent,
    borderTopStyle: "solid",
    borderTopWidth: 1,
    marginBlockStart: 32,
    marginBlockEnd: 24,
    paddingBlockStart: 24,
  },
});

export default function Home() {
  return (
    <main {...stylex.props(styles.main)}>
      <h1 {...stylex.props(styles.title)} lang="en">
        Next.js Reference
      </h1>
      <p {...stylex.props(styles.intro)}>品牌官網的開發起點。</p>
      <StartGuide />
    </main>
  );
}
