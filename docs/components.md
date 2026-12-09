# Component authoring

Use these project conventions when adding or changing components. Start with the closest implementation and its consumers. Check [package.json](../package.json), [package-lock.json](../package-lock.json) and installed types before adopting an API from current online examples. Read only the upstream sections relevant to the task; for Next.js changes, use the installed guides described in [AGENTS.md](../AGENTS.md).

- [Choose the owner and primitive](#choose-the-owner-and-primitive)
- [Preserve composition](#preserve-composition)
- [Own state and interaction](#own-state-and-interaction)
- [Compose styles deliberately](#compose-styles-deliberately)
- [Verify the changed contract](#verify-the-changed-contract)

## Choose the owner and primitive

- Keep page-specific components near their page. Extract a shared component when current consumers need a common UI contract. Make responsibilities, names and data flow easy to follow; each layer should solve a present problem.
- Prefer native HTML for simple controls and links. Use Ariakit when the required widget needs its interaction, keyboard or focus behavior. Choose by behavior: `Disclosure` expands content, `Select` chooses a value, `Menu` exposes commands, and `Combobox` supports input with suggestions. A dropdown appearance alone does not determine its semantics.
- Keep the public API small and explicit. Derive element props from React or the relevant Ariakit component. Add variants, slots or polymorphism only for actual consumers; avoid recreating every Ariakit export as a project wrapper.
- Keep page/layout Server Components and place client boundaries around browser interaction. StyleX alone does not require `"use client"`. Ordinary event callbacks and render functions belong within the client boundary; do not pass them from a Server Component to a Client Component.

References: [Ariakit Button](https://ariakit.com/components/button), [Menu versus Select](https://ariakit.com/components/menu#should-i-use-menu-or-select), [Next.js boundaries](https://nextjs.org/docs/app/getting-started/server-and-client-components).

## Preserve composition

Use Ariakit's element form of `render` for ordinary composition. [StartGuide](../src/app/start-guide.tsx) combines `Disclosure` with the shared [Button](../src/components/button.tsx):

```tsx
<Disclosure render={<Button />}>如何開始客製化？</Disclosure>;
```

Keep the provider/content wiring shown in that example. Render one semantic control, without nesting interactive elements. Ariakit merges the rendered element's class, style, ref and event props; a custom component must still preserve them internally. Use a render function only when it is needed, and forward/merge its supplied HTML props explicitly.

- Forward native props, including `id`, `aria-*`, `data-*`, events and `ref`, to the intended DOM element. Consume project-only props before spreading the rest.
- Preserve external `className` and native `style` when adding internal styles. Resolve collisions explicitly; two JSX spreads can overwrite either side's class or inline styles. Follow the StyleX contract below.
- Keep caller event handlers when adding local behavior. Make handler order and cancellation with `defaultPrevented` deliberate where cancellation is part of the interaction; prefer Ariakit composition over a new generic event-merging utility.
- Forward the ref to the actual control; combine it with an internal ref only when both are needed. In this project's React 19 setup, a function component can receive `ref` as a prop. `forwardRef` is not a requirement for new wrappers.
- Preserve native behavior: the shared Button defaults to `type="button"`, while callers can request submit/reset. Use links for navigation and keep icon-only controls accessibly named.

References: [Ariakit Composition](https://ariakit.com/guide/composition), [React ref guidance](https://react.dev/reference/react/forwardRef). Ariakit's [Coding guidelines](https://ariakit.com/guide/coding-guidelines) describe its documentation examples, not application requirements. Keep this repo's conventions rather than imposing its import, type or older ref examples universally.

## Own state and interaction

- Prefer a local Provider for ordinary widget state. Use a store when current behavior needs explicit coordination or operations such as `hide()`. [StartGuide](../src/app/start-guide.tsx) and [SiteHeader](../src/app/site-header.tsx) demonstrate these two needs.
- Choose one owner for each state. Use `defaultOpen`/`defaultValue` for initialization, or controlled `open`/`value` with the matching setter when the application owns it. Avoid an Effect that synchronizes duplicate local and Ariakit state.
- Subscribe to the store fields needed for rendering, for example `useStoreState(store, "open")`. An imperative state snapshot is not a reactive subscription. Derive values from existing inputs instead of storing a second copy.
- Preserve Ariakit's keyboard and focus behavior. For dialogs, supply an accessible name; `DialogHeading` must be inside `Dialog` to establish its label. Change initial/return focus or dismissal behavior only for an explicit interaction requirement, and verify that flow.
- Style documented state attributes or your own classes/data attributes. Avoid depending on Ariakit's internal DOM structure or undocumented attributes as styling APIs.

| State                                           | Styling hook                                                                |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| Native keyboard focus                           | `:focus-visible`                                                            |
| Ariakit keyboard focus, including virtual focus | `[data-focus-visible]`                                                      |
| Active composite item                           | `[data-active-item]`                                                        |
| Disabled                                        | Native `:disabled` and, where Ariakit supplies it, `[aria-disabled="true"]` |
| Expanded disclosure trigger                     | `[aria-expanded="true"]`                                                    |

Keep virtual focus visible on the active item. The existing global `:focus-visible` outline covers native focus, but does not by itself cover virtual focus. A disabled appearance must match disabled behavior; do not treat a CSS selector or `aria-disabled` alone as event prevention.

References: [Component providers](https://ariakit.com/guide/component-providers), [Component stores](https://ariakit.com/guide/component-stores), [Styling](https://ariakit.com/guide/styling), [DialogHeading](https://ariakit.com/reference/dialog-heading).

## Compose styles deliberately

- Colocate `stylex.create` with the component and use names that express intent. Share meaningful cross-component values through [tokens.stylex.ts](../src/styles/tokens.stylex.ts); local values can remain local. Extend the existing theme approach when it fits the requirement.
- Keep style definitions statically analyzable. Use supported StyleX variables/constants for shared values rather than arbitrary imported objects or runtime helper calls. Do not spread raw or compiled style objects to compose styles; use `stylex.props` at the application point.
- Express finite variants with predefined styles and ordinary conditions/indexing. Use a dynamic style function for values known only at runtime. A variants framework is unnecessary without a concrete need.
- Write pseudo-class and media conditions under the affected property with a `default` value. [SiteHeader](../src/app/site-header.tsx) shows responsive values and `:is([data-active-item])`. Check applicable focus, disabled, dark-mode, narrow-screen and reduced-motion states.

Apply StyleX styles together and preserve the complete result:

```tsx
<div {...stylex.props(styles.base, selected && styles.selected)} />;
```

For the same property and condition, the later StyleX style wins. Shorthand/longhand resolution also depends on the installed compiler and `styleResolution`; prefer explicit longhand/logical properties where overlap would be unclear. Concatenating generated class names does not provide StyleX's property-aware merge.

### Native props and style overrides

- Keep `style` as the native React inline-style prop and `className` as an additional CSS-class hook on composable wrappers.
- When a consumer actually needs StyleX overrides, add a separately named, typed prop such as `xstyle?: StyleXStyles`. Merge it with local styles in one `stylex.props` call and document the intended precedence. Limit accepted properties only when the component has a concrete invariant to protect.
- `stylex.props` can emit inline CSS variables in `style` for dynamic values. At a wrapper boundary, preserve its output and explicitly merge its `className` and `style` with incoming native props. Define inline-style precedence; avoid accidentally replacing variables or caller-supplied styles.
- The current Button extracts only the generated class name because its local styles are static, and passes through caller props. Revisit that implementation if adding dynamic styles or StyleX overrides. Its class-name concatenation is not an override contract for other StyleX styles.

### CSS Modules and global styles

Use a colocated CSS Module when it expresses a required selector or third-party DOM rule more clearly. Keep ownership of each styled property clear. If StyleX and CSS Modules must overlap, verify the actual cascade: [PostCSS](../postcss.config.mjs) enables CSS layers, and class-name string order does not decide precedence. Keep [globals.css](../src/app/globals.css) focused on reset, document defaults, theme entry and global accessibility rules.

References: [Thinking in StyleX](https://stylexjs.com/docs/learn/thinking-in-stylex/), [Defining styles](https://stylexjs.com/docs/learn/styling-ui/defining-styles/), [Using styles](https://stylexjs.com/docs/learn/styling-ui/using-styles/), [stylex.props](https://stylexjs.com/docs/api/javascript/props/), [Variants](https://stylexjs.com/docs/learn/recipes/variants), [Static types](https://stylexjs.com/docs/learn/static-types/). The official [LLM resources](https://stylexjs.com/docs/llm-resources) provide authoring and installation Markdown; consult authoring sections as needed and installation only when changing integration. Keep the existing tooling and authoring conventions unless the task requires changing them.

## Verify the changed contract

Follow [AGENTS.md](../AGENTS.md), [frontend-review](../.agents/skills/frontend-review/SKILL.md) and [browser-qa](../.agents/skills/browser-qa/SKILL.md); commands and setup live in [README.md](../README.md). Type checking alone does not validate StyleX compilation, so build after style changes.

Select checks from the actual change: forwarding of props/ref/events, disclosure state and content, dialog focus/dismissal, combobox keyboard selection and active-item visibility, or dynamic styles and CSS cascade. Exercise affected consumers, responsive layouts and themes where relevant. A passing click or build does not establish accessibility or visual correctness.

Keep durable tests for important product behavior or reproduced bugs, with observable assertions. Add no fixed per-component test quota. Review responsibility, public API, state ownership and removable complexity alongside behavior. When changing a referenced pattern, update this guide's affected examples or constraints so the next agent follows the current implementation.
