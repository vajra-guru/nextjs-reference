"use client";

import {
  Disclosure,
  DisclosureContent,
  DisclosureProvider,
} from "@ariakit/react";
import * as stylex from "@stylexjs/stylex";
import { Button } from "../components/button";

const styles = stylex.create({
  content: { marginBlockStart: 16 },
});

export function StartGuide() {
  return (
    <DisclosureProvider>
      <Disclosure render={<Button />}>如何開始客製化？</Disclosure>
      <DisclosureContent {...stylex.props(styles.content)}>
        從 <code>src/app/page.tsx</code> 修改首頁，在{" "}
        <code>src/styles/tokens.stylex.ts</code> 設定品牌色。
      </DisclosureContent>
    </DisclosureProvider>
  );
}
