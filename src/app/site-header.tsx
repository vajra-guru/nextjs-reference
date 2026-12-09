"use client";

import {
  Combobox,
  ComboboxItem,
  ComboboxList,
  ComboboxProvider,
  Popover,
  PopoverDisclosure,
  usePopoverStore,
} from "@ariakit/react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type PointerEvent, type RefObject } from "react";
import { tokens } from "../styles/tokens.stylex";
import { ThemeToggle } from "./theme-toggle";

import { sections, type NavigationSection } from "./navigation";

const searchablePages = sections.flatMap((section) => [
  section,
  ...(section.children ?? []),
]);

const styles = stylex.create({
  header: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: tokens.line,
  },
  row: {
    maxWidth: 1080,
    marginInline: "auto",
    paddingInline: { default: tokens.gutter, "@media (max-width: 420px)": 12 },
    paddingBlock: 12,
    display: "flex",
    alignItems: "center",
    gap: { default: 16, "@media (max-width: 420px)": 6 },
  },
  brand: {
    fontFamily: "Georgia, serif",
    fontSize: { default: 24, "@media (max-width: 420px)": 18 },
    color: tokens.ink,
    textDecoration: "none",
    lineHeight: 1.15,
  },
  trigger: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    borderWidth: 0,
    borderRadius: 8,
    paddingBlock: 9,
    paddingInline: 12,
    backgroundColor: tokens.surface,
    color: tokens.ink,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  panel: {
    zIndex: 2,
    display: "flex",
    maxWidth: "calc(100vw - 24px)",
    padding: 8,
    backgroundColor: tokens.paper,
    color: tokens.ink,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: tokens.line,
    borderRadius: 12,
    boxShadow: "0 12px 32px rgb(0 0 0 / 14%)",
  },
  pane: { width: "min(17rem, calc(100vw - 44px))", padding: 4, minWidth: 0 },
  inactivePane: {
    display: { default: "block", "@media (max-width: 640px)": "none" },
  },
  paneActions: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBlockEnd: 8,
  },
  input: {
    width: "100%",
    font: "inherit",
    padding: 10,
    backgroundColor: tokens.surface,
    color: tokens.ink,
    borderWidth: 0,
    borderRadius: 6,
  },
  list: { marginBlockStart: 8 },
  item: {
    display: "block",
    paddingBlock: 8,
    paddingInline: 10,
    color: tokens.ink,
    textDecoration: "none",
    borderRadius: 6,
    backgroundColor: {
      default: "transparent",
      ":hover": tokens.surface,
      ":is([data-active-item])": tokens.surface,
    },
  },
  empty: { padding: 10 },
});

function isDesktopMouse(event: PointerEvent) {
  return event.pointerType === "mouse" && matchMedia("(width > 640px)").matches;
}

function MenuPane({
  pages,
  searchPages = pages,
  title,
  pathname,
  onNavigate,
  onExpand,
  onPreview,
  inputRef,
}: {
  pages: NavigationSection[];
  searchPages?: NavigationSection[];
  title: string;
  pathname: string;
  onNavigate: () => void;
  onExpand?: (section: NavigationSection) => void;
  onPreview?: (section: NavigationSection | null) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  const [query, setQuery] = useState("");
  function preview(event: PointerEvent, page: NavigationSection) {
    if (onPreview && isDesktopMouse(event)) {
      onPreview(page.children ? page : null);
    }
  }
  const term = query.trim().toLowerCase();
  const results = term
    ? searchPages.filter((page) =>
        `${page.label} ${page.terms}`.toLowerCase().includes(term),
      )
    : pages;
  return (
    <ComboboxProvider open value={query} setValue={setQuery}>
      <Combobox
        ref={inputRef}
        placeholder={`${title}…`}
        aria-label={title}
        {...stylex.props(styles.input)}
      />
      <ComboboxList aria-label={title} {...stylex.props(styles.list)}>
        {results.map((page) =>
          page.children && onExpand ? (
            <ComboboxItem
              key={page.href}
              value={page.label}
              onPointerEnter={(event) => preview(event, page)}
              setValueOnClick={false}
              hideOnClick={false}
              onClick={() => onExpand(page)}
              {...stylex.props(styles.item)}
            >
              {page.label} <span aria-hidden="true">›</span>
            </ComboboxItem>
          ) : (
            <ComboboxItem
              key={page.href}
              value={page.label}
              onPointerEnter={(event) => preview(event, page)}
              render={<Link href={page.href} onNavigate={onNavigate} />}
              aria-current={pathname === page.href ? "page" : undefined}
              {...stylex.props(styles.item)}
            >
              {page.label}
            </ComboboxItem>
          ),
        )}
      </ComboboxList>
      {!results.length && (
        <p role="status" {...stylex.props(styles.empty)}>
          找不到符合的頁面
        </p>
      )}
    </ComboboxProvider>
  );
}

export function SiteHeader() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const popover = usePopoverStore({ placement: "bottom-start" });
  const [expanded, setExpanded] = useState<NavigationSection | null>(null);
  const rootInput = useRef<HTMLInputElement>(null);
  const childInput = useRef<HTMLInputElement>(null);
  function back() {
    setExpanded(null);
    requestAnimationFrame(() => rootInput.current?.focus());
  }
  return (
    <header {...stylex.props(styles.header)}>
      <div {...stylex.props(styles.row)}>
        <Link href="/" lang="en" {...stylex.props(styles.brand)}>
          Next.js Reference
        </Link>
        <nav aria-label="主要導覽">
          <PopoverDisclosure
            store={popover}
            onClick={() => setExpanded(null)}
            {...stylex.props(styles.trigger)}
          >
            {searchablePages.find((page) => page.href === pathname)?.label ??
              "瀏覽頁面"}{" "}
            <span aria-hidden="true">⌄</span>
          </PopoverDisclosure>
          <Popover
            store={popover}
            aria-label="瀏覽頁面"
            fixed
            gutter={8}
            unmountOnHide
            {...stylex.props(styles.panel)}
          >
            <div
              onPointerEnter={(event) => {
                if (isDesktopMouse(event))
                  rootInput.current?.focus({ preventScroll: true });
              }}
              {...stylex.props(styles.pane, expanded && styles.inactivePane)}
            >
              <MenuPane
                pages={sections}
                searchPages={searchablePages}
                title="搜尋所有頁面"
                pathname={pathname}
                inputRef={rootInput}
                onNavigate={() => popover.hide()}
                onPreview={setExpanded}
                onExpand={(section) => {
                  setExpanded(section);
                  requestAnimationFrame(() => childInput.current?.focus());
                }}
              />
            </div>
            {expanded?.children && (
              <div
                key={expanded.href}
                onPointerEnter={(event) => {
                  if (isDesktopMouse(event))
                    childInput.current?.focus({ preventScroll: true });
                }}
                {...stylex.props(styles.pane)}
                onKeyDownCapture={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    back();
                  }
                }}
              >
                <div {...stylex.props(styles.paneActions)}>
                  <button
                    type="button"
                    onClick={back}
                    aria-label="返回所有頁面"
                    {...stylex.props(styles.trigger)}
                  >
                    返回
                  </button>
                  <Link
                    href={expanded.href}
                    onNavigate={() => popover.hide()}
                    {...stylex.props(styles.item)}
                  >
                    {expanded.label} 總覽
                  </Link>
                </div>
                <MenuPane
                  pages={expanded.children}
                  title={`搜尋 ${expanded.label}`}
                  pathname={pathname}
                  onNavigate={() => popover.hide()}
                  inputRef={childInput}
                />
              </div>
            )}
          </Popover>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
