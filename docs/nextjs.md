# Next.js implementation

Use these project conventions when changing routes, Server/Client boundaries, data, caching, metadata, assets or deployment. Read the sections that affect the task; data and mutation guidance applies when those features are introduced. Component composition and styling live in [Component authoring](components.md).

- [Check the version and deployment target](#check-the-version-and-deployment-target)
- [Keep route and module ownership clear](#keep-route-and-module-ownership-clear)
- [Choose data freshness and loading deliberately](#choose-data-freshness-and-loading-deliberately)
- [Handle mutations and failures at their boundary](#handle-mutations-and-failures-at-their-boundary)
- [Build public pages and assets for their host](#build-public-pages-and-assets-for-their-host)
- [Verify the production behavior](#verify-the-production-behavior)

## Check the version and deployment target

Start with [package.json](../package.json), [next.config.mjs](../next.config.mjs) and the relevant installed documentation. Search `node_modules/next/dist/docs/llms.txt` by topic, then open the matching file under that directory. Current online examples and new `create-next-app` defaults can differ from this existing project. Keep the managed instructions in [AGENTS.md](../AGENTS.md).

The current configuration supports two targets:

| `PAGES_BASE_PATH`                  | Build and runtime contract                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Not defined                        | Normal Next.js build, served by `npm start`; routes can be static or use the server when required.                  |
| Defined, including an empty string | `output: "export"`, the supplied `basePath` and `trailingSlash: true`; the host serves generated files from `out/`. |

- Preserve both targets while this repo's [CI](../.github/workflows/pages.yml) exercises them. A feature requiring a Next.js runtime needs a compatible deployment; update the intended configuration, CI and documentation together when that is part of the requested change.
- Static export runs Server Components at build time. It has no Next.js server for Server Actions, request-dependent handlers, cookies or ISR. A build-time `GET` Route Handler can emit a static file when explicitly marked `dynamic = "force-static"` in the current version.
- Dynamic routes need `generateStaticParams()` to enumerate exported paths; unknown paths cannot be generated on demand. Set `dynamicParams = false` when the normal server build should also serve only that known path set.
- `cacheComponents` and `partialPrefetching` are currently disabled and are unsupported with static export. Follow the installed **Caching and Revalidating (Previous Model)** guide for this configuration. Do not enable a feature merely to match an example that assumes a different caching model.

References: [AI coding agents and bundled docs](https://nextjs.org/docs/app/guides/ai-agents), [Static exports](https://nextjs.org/docs/app/guides/static-exports), [generateStaticParams](https://nextjs.org/docs/app/api-reference/functions/generate-static-params), [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components).

## Keep route and module ownership clear

- Let a route own its content, data and metadata. Put shared UI in a layout when its routes need it, and page-specific code beside its page. Layouts are reused across navigation; read changing pathname/query state in a small Client Component when needed. [SiteHeader](../src/app/site-header.tsx) owns the current navigation interaction.
- Use `next/link` for ordinary internal navigation. Use `useRouter` from `next/navigation` for behavior that actually needs imperative navigation. Keep default prefetch behavior unless a measured or product-specific need justifies changing it.
- Keep pages/layouts on the server and place `"use client"` at the smallest useful interaction boundary. It moves imported modules into the client graph, even if those modules have no directive. Render server content on the server and pass it through `children` or another slot to a client wrapper when appropriate.
- Send only the fields a client consumer needs, using React-supported serializable values. This is broader than JSON, but does not include ordinary event callbacks or arbitrary class instances. Mark sensitive/server-exclusive modules with `import "server-only"`; `"use server"` declares Server Functions and is not a general server-only module marker. Values explicitly sent to the client remain exposed.
- Client Components also participate in prerendering. Keep their server output and initial browser render consistent; read browser storage or APIs in events/effects when required. Fix hydration mismatches at their source. Use `ssr: false` or suppression only for a concrete, narrow need. The root [theme bootstrap](../src/app/layout.tsx) deliberately sets the document theme before hydration; it is not a general pattern for suppressing mismatches.
- Await route `params`, page `searchParams` and async request APIs such as `cookies()` and `headers()`. Use generated `PageProps`, `LayoutProps` or `RouteContext` where helpful; the existing typecheck runs `next typegen`. Page `searchParams` is a plain object after awaiting, not `URLSearchParams`. Validate external input rather than trusting TypeScript types.
- Reading page `searchParams` on the server requires request-time rendering in this configuration. For query-driven UI on an exported/static page, isolate `useSearchParams` in a Client Component under `Suspense`. Development can hide the missing boundary; check a production build.

References: [Layouts](https://nextjs.org/docs/app/api-reference/file-conventions/layout), [Link](https://nextjs.org/docs/app/api-reference/components/link), [Server and Client boundary](https://nextjs.org/docs/app/guides/server-and-client-boundary), [React serialization](https://react.dev/reference/rsc/use-client#serializable-types-returned-by-server-components), [Async request APIs](https://nextjs.org/docs/app/guides/upgrading/version-16#async-request-apis-breaking-change), [useSearchParams](https://nextjs.org/docs/app/api-reference/functions/use-search-params).

## Choose data freshness and loading deliberately

Apply these rules when adding data; the current demonstration pages need no data-access framework or loading scaffolding.

- Read initial data near its Server Component consumer, directly from the source or a shared server function. Avoid fetching this app's own Route Handler from a Server Component: it adds an HTTP round trip and can fail during a build with no app server. Use native `fetch` where sufficient; add a client data library only for concrete requirements such as polling or client cache coordination. Server Actions are for mutations, not the default mechanism for reading initial data.
- Check failed HTTP responses explicitly and distinguish missing content from an upstream failure. Start independent, authorized reads concurrently; await dependencies in order. Keep authorization before protected work.
- Decide whether content is generated at build time, shared with a defined freshness policy, or fetched per request. The default `fetch` does not persistently cache its response, but an otherwise static route can still fetch at build time and serve prerendered output. Omitting cache options does not promise fresh HTML on every visit.
- In the current caching model, use `cache: "force-cache"` or `next.revalidate` for intentional persistent caching, and `cache: "no-store"` for request-time freshness when a server is available. Avoid contradictory options. Exported server content changes through a new build/deploy; runtime revalidation requires a server. Keep user-specific results out of shared public caches.
- Request memoization and `React.cache` deduplicate work within a server render; they do not define cross-request freshness. React Compiler also does not select a data-cache policy. After a mutation, invalidate affected data or paths according to the required consistency. `router.refresh()` requests a new server render but does not expire the persistent Data Cache; consult the installed revalidation APIs for stale-while-revalidate versus immediate read-your-writes behavior.
- When runtime work is slow, put `Suspense` around the component that actually suspends, with a useful fallback. Awaiting all data before returning that boundary prevents it from streaming that work. Use `loading.tsx` for an appropriate route-level pending state; it wraps the page and descendants, not its own segment's layout. Add boundaries where the user benefits from independent loading.

References: [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data), [Server Components and backend access](https://nextjs.org/docs/app/guides/backend-for-frontend#server-components), [fetch options](https://nextjs.org/docs/app/api-reference/functions/fetch), [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components), [useRouter](https://nextjs.org/docs/app/api-reference/functions/use-router), [loading.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/loading).

## Handle mutations and failures at their boundary

Use this section when adding forms, server operations or fallible data. Confirm the deployment supports the required runtime first.

- Prefer Server Actions for mutations tied to React UI; use Route Handlers when an HTTP endpoint is required, such as a webhook or another client. Both are callable server entry points. Validate arguments, route/query input and `FormData` at runtime, and enforce the operation's authentication and resource authorization in the server entry point or the server function it calls. A hidden button or layout check is insufficient; a public form does not automatically require login.
- Keep credentials and privileged access in server-only code. Treat `NEXT_PUBLIC_*` values as public build-time configuration. Return only client-needed data; a server-only import guard cannot protect secrets included in rendered output or responses.
- Use native form semantics, associated labels and named inputs. The shared [Button](../src/components/button.tsx) defaults to `type="button"`, so request `type="submit"` explicitly. Provide observable pending, validation, success and failure feedback as applicable. Keep entered values on validation failure when the interaction requires it; check the installed React form-action reset behavior.
- Return expected validation/business failures as useful action state. Use `notFound()` for truly missing content and let unexpected failures reach an appropriate error boundary. Do not turn every failed request into a 404 or swallow `redirect()`/`notFound()` control flow in a broad catch.
- Place `error.tsx` where recovery is useful; it is a Client Component and does not catch failures in its own segment's layout. Use the installed API: currently `retry()` refetches and rerenders the segment, while `reset()` only clears the boundary and rerenders. Add global or segment boundaries for actual recovery needs, with safe user-facing messages.

References: [Data security](https://nextjs.org/docs/app/guides/data-security), [Forms](https://nextjs.org/docs/app/guides/forms), [React form actions](https://react.dev/reference/react-dom/components/form), [Environment variables](https://nextjs.org/docs/app/guides/environment-variables), [Error handling](https://nextjs.org/docs/app/getting-started/error-handling), [error.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/error).

## Build public pages and assets for their host

- Use the server Metadata API for content-appropriate titles and descriptions, and keep the document language accurate. [RootLayout](../src/app/layout.tsx) supplies defaults; individual routes already own page titles. Add canonical URLs, Open Graph assets, robots or a sitemap when the actual content and public origin are known. Verify emitted absolute URLs and subpaths; avoid making every page inherit the homepage canonical. Nested metadata such as `openGraph` is shallowly replaced, so preserve required fields deliberately.
- A sitemap should list actual canonical pages with truthful modification dates. `robots.txt` applies from the host root: a file under the GitHub Pages project subpath cannot control that host's crawling. Do not invent an origin or generate a changing `lastModified` merely from build time.
- `Link` applies `basePath` to internal navigation. Raw public asset/download URLs need the correct prefix; bundler-generated URLs may already include it. Verify the resulting URLs instead of prefixing every string. `basePath` is fixed at build time; `assetPrefix` is not a substitute for serving public files under the project subpath.
- When adding images, provide appropriate alt text and reserve space with dimensions or a correctly sized `fill` container. Supply `sizes` for responsive images. `next/image`'s default optimizer needs a server; exports need a custom loader/service or prepared assets delivered without that optimizer. `unoptimized` serves the original source without generating responsive variants; prepare suitably sized files or provide variants explicitly. Keep offscreen images lazy and preload only a known important image when justified; check the installed API rather than copying older `priority` examples.
- Keep the existing system fonts unless the design needs a custom font. When needed, use `next/font` with only the required families, weights and subsets. Google fonts are downloaded at build time and self-hosted for visitors; local fonts also avoid that build-time network dependency.
- When a feature needs third-party scripts or embedded content, scope them to the routes/layouts that use them and choose loading time from the behavior's requirements. Defer nonessential work, assess network/main-thread cost and verify useful loading/failure behavior when the dependency is slow or unavailable. Keep unrelated content and controls usable; follow the installed `next/script` guidance for script integrations.

References: [Metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [robots.txt location](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt), [basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath), [Image](https://nextjs.org/docs/app/api-reference/components/image), [Fonts](https://nextjs.org/docs/app/getting-started/fonts), [Scripts](https://nextjs.org/docs/app/guides/scripts).

## Verify the production behavior

Follow [AGENTS.md](../AGENTS.md), [frontend-review](../.agents/skills/frontend-review/SKILL.md) and [browser-qa](../.agents/skills/browser-qa/SKILL.md); commands and deployment setup live in [README.md](../README.md).

- Run relevant format, lint and type checks. For routing, rendering, caching, assets or configuration changes, inspect a fresh production build and its static/dynamic route output. Development success does not prove prerendering, cache behavior or production prefetching.
- Exercise affected journeys against that build. For export/basePath-sensitive changes, also serve the exported output at the intended prefix and check direct visits, reloads, navigation/history and affected assets. Existing CI builds both modes, but its E2E smoke test covers the normal server, not the exported subpath.
- Choose performance work from an observed problem and compare the affected production scenario. A bundle change, one lab score or a passing build is not evidence of real-user Web Vitals. Add monitoring only when the product has a destination and a need for those measurements.
- Keep checks proportional to changed behavior and record actual coverage. Update these configuration-dependent rules and references when migrating the framework, cache model or host.

References: [Production checklist](https://nextjs.org/docs/app/guides/production-checklist), [Prefetching](https://nextjs.org/docs/app/guides/prefetching), [Web Vitals measurement](https://web.dev/articles/vitals).
