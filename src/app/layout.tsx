import type { Metadata } from "next";
import type { ReactNode } from "react";
import * as stylex from "@stylexjs/stylex";
import { tokens } from "../styles/tokens.stylex";
import { SiteHeader } from "./site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Next.js Reference", template: "%s | Next.js Reference" },
  description: "以 Next.js 建立品牌官網的開發起點。",
};

const styles = stylex.create({
  body: {
    backgroundColor: tokens.paper,
    color: tokens.ink,
    fontFamily: "system-ui, sans-serif",
    lineHeight: 1.6,
  },
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <script>{`try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`}</script>
      </head>
      <body {...stylex.props(styles.body)}>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
