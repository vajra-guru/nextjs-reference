"use client";

import * as stylex from "@stylexjs/stylex";
import { tokens } from "../styles/tokens.stylex";

const styles = stylex.create({
  toggle: {
    marginInlineStart: "auto",
    width: 42,
    height: 42,
    flexShrink: 0,
    borderWidth: 0,
    borderRadius: "50%",
    backgroundColor: { default: "transparent", ":hover": tokens.surface },
    color: tokens.ink,
    cursor: "pointer",
    fontSize: 24,
  },
});

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // The selected theme still applies when browser storage is unavailable.
    }
  }
  return (
    <button
      type="button"
      title="切換明暗主題"
      aria-label="切換明暗主題"
      onClick={toggleTheme}
      {...stylex.props(styles.toggle)}
    >
      <span aria-hidden="true">◐</span>
    </button>
  );
}
