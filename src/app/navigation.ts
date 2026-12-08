export type NavigationPage = {
  label: string;
  href: string;
  terms: string;
};

export type NavigationSection = NavigationPage & {
  children?: NavigationPage[];
};

export const componentPages: NavigationPage[] = [
  { label: "Button", href: "/components/button", terms: "按鈕 清除 重設" },
];

export const sections: NavigationSection[] = [
  {
    label: "Tech Stack",
    href: "/tech-stack",
    terms: "技術 工具 Next.js React StyleX Ariakit Biome",
  },
  {
    label: "Components",
    href: "/components",
    terms: "元件",
    children: componentPages,
  },
  { label: "Patterns", href: "/patterns", terms: "模式 Disclosure 展開" },
  { label: "Architecture", href: "/architecture", terms: "架構 路由 layout" },
];
