# Next.js Reference

Reusable website starter for AI-assisted development: Next.js, Ariakit and StyleX.

## Task ownership and completion

- The primary agent owns the requested outcome through implementation, integration, validation, findings resolution and delivery. Delegation does not transfer that responsibility.
- Declare the task complete only when observable acceptance is verified, applicable checks pass, required reviews are complete with no unresolved material findings, and the requested delivery is fulfilled. Verification and review evidence must cover the current candidate; optional suggestions alone do not block completion.
- If a required check or independent review is unavailable, continue useful in-scope work and report the remaining verification as pending, with its blocker. Do not substitute self-review for required independent review or present unverified work as complete.

## Implement

- Read `git status --short` and the relevant diff; preserve existing user changes.
- Define the outcome and observable acceptance. Read the closest implementation and its direct consumers; load other context only when needed. Setup: [README.md](README.md). Commands: [package.json](package.json).
- Use the smallest clear design that satisfies the current need. Keep responsibilities, names and data flow explicit; prefer readability over fewer lines, and reuse/native APIs before new abstractions or dependencies.
- Keep pages/layouts as Server Components and isolate browser interaction in small Client Components. Colocate page-specific code; extract shared components or features when actual consumers need them.
- Before adding or changing components, read [Component authoring](docs/components.md) for Ariakit composition, state ownership and StyleX contracts. Use semantic HTML, colocated styles and shared tokens; check APIs against the installed versions.
- For routing, Server/Client data flow, caching, metadata/assets or deployment changes, read the relevant sections of [Next.js implementation](docs/nextjs.md). Check the current configuration and target before choosing framework APIs; this starter supports both a Next.js server and a static export.

## React Compiler

- [next.config.mjs](next.config.mjs) enables React Compiler in its default inference mode. Write PascalCase components and `use…` Hooks. Use ordinary expressions and inline handlers for new code. Eligible client code is optimized automatically without a `"use memo"` directive.
- Keep render pure, treat props and state as immutable, and call Hooks at the top level. Put interaction side effects in event handlers. Effects that synchronize external systems should declare all reactive dependencies and work even if React discards a cached value.
- Preserve existing `memo`, `useMemo` and `useCallback` unless their removal is tested. For new manual memoization, identify the measured cost or the consumer that needs control over identity. When reviewing a compiler diagnostic or a suspected regression, follow the [project example and verification steps](README.md#react-compiler).

## Verify and deliver

- Run relevant checks: `npm run format:check`, `npm run verify`; build after routing, styles or configuration changes. Run affected E2E tests against a fresh production build; setup is in README.
- For user-visible changes, use [browser-qa](.agents/skills/browser-qa/SKILL.md) to exercise real UI journeys and responsive layouts with agent-browser. Documentation-only changes need no browser pass.
- For non-trivial code changes, use [frontend-review](.agents/skills/frontend-review/SKILL.md). Native reviews must also inspect the current diff and consumers for correctness, clear ownership, readability, maintainability and removable complexity. Use an independent review for shared behavior, architecture or security changes.
- Fix material findings, rerun affected checks and review the updated diff. Keep durable tests for important product behavior or reproduced bugs. When adapting this starter, replace demo pages, navigation and their example tests together; update affected docs.
- Report changed behavior, checks actually run, browser/viewport coverage and remaining gaps. Never call unexecuted checks passing. Follow the requested PR/merge scope and existing repository gates.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
