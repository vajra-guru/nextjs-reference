import * as stylex from "@stylexjs/stylex";

export const tokens = stylex.defineVars({
  paper: stylex.types.color("light-dark(#f7f5ef, #1a201c)"),
  ink: stylex.types.color("light-dark(#23271e, #f0f1e6)"),
  accent: stylex.types.color("light-dark(#435e2f, #b3cc95)"),
  surface: stylex.types.color("light-dark(#e9eae1, #2b332d)"),
  line: stylex.types.color("light-dark(#c8cbbf, #525d51)"),
  gutter: stylex.types.length("24px"),
});
