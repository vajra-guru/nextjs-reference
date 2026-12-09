---

name: frontend-review
description: Review non-trivial frontend diffs for correctness, architectural clarity, readability, maintainability and unnecessary complexity. Use for code reviews and before delivering changes to components, routes, shared styles, state, data flow or frontend configuration. Select review depth from the changed behavior and its consumers.
---

# Frontend review

## Establish the scope

1. Read the requested outcome, acceptance criteria and current diff. Identify the base revision; include relevant staged, unstaged and new files. Preserve unrelated work.
2. Follow imports to affected consumers and the closest working example. For component APIs, state or styles, apply [Component authoring](../../../docs/components.md). For routing, Server/Client data flow, caching, metadata/assets or deployment, apply the relevant [Next.js implementation](../../../docs/nextjs.md) rules. Read only relevant installed-version documentation and tests. Do not load the entire repository or every reference page.
3. Review the actual candidate. Use the native review facility or a separate reviewer session when independence is required; label self-review honestly. A skill invocation alone is not an independent review.

## Select relevant lenses

Always check correctness, minimality and readability/maintainability in changed code. Inspect architecture when responsibilities, dependencies or data flow change. Apply other lenses only to affected boundaries; keep review depth proportional to the diff.

| Lens                          | Look for                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Correctness                   | Acceptance gaps, regressions, state transitions and affected consumers; reproduce suspected bugs where practical.                                            |
| Architecture                  | Clear component/module responsibilities, feature ownership, dependency direction and Server/Client boundaries; colocate related code.                        |
| Minimality                    | Removable layers, duplicated state/configuration, unnecessary dependencies and speculative extension points.                                                 |
| Readability / Maintainability | Intent-revealing names, cohesive functions/components, explicit props/state/effects and straightforward control flow; consistent contracts and current docs. |
| Accessibility                 | Semantic controls, accessible names, keyboard reachability, visible focus, focus return and overlay behavior.                                                |
| UX / RWD                      | Applicable loading/error/empty states, narrow-screen reachability, wrapping, clipping and feedback after actions.                                            |
| Performance                   | Unnecessary client JavaScript, serial/repeated requests and effects that duplicate derived state; measure before claiming a performance regression.          |
| Security                      | Client-exposed secrets, unsafe HTML/URLs and missing server-side authorization/validation when those surfaces change.                                        |
| Validation                    | Checks that exercise the changed behavior, meaningful assertions, relevant negative cases and honest coverage limits.                                        |

For design quality, ask:

- Can the next maintainer locate the owner of a behavior and follow its inputs, state, side effects and output without tracing unnecessary layers?
- Would a change to this behavior stay within its owning code, or require coordinating unrelated modules? Address concrete coupling; avoid speculative extensibility.
- Would removing this abstraction still satisfy the current requirement?
- Can an existing component, React, Next.js, Ariakit or a Web Platform API do this directly?
- Which present consumer needs the dependency, configuration or extension point?

Prefer the simpler design when it preserves correctness, accessibility and required behavior. Clean code should make intent and future edits easier to understand, not merely shorten the diff. Accept that no useful simplification may remain; avoid unrelated rewrites and subjective style findings without a concrete readability or maintenance cost.

## Findings and closure

- Leave formatting, lint and types to the existing tools. Inspect their results; spend review effort on behavior and design.
- Report actionable findings in priority order: severity, file/location, trigger, user impact, evidence and the smallest sufficient correction. Separate verified defects from questions or optional suggestions.
- Use [browser-qa](../browser-qa/SKILL.md) when a claim needs real interaction or visual evidence. Do not infer visual or accessibility conformance from code or a passing build alone.
- For review-only requests, return findings without editing. During implementation, let the implementing agent fix material findings, rerun affected checks and obtain review of the updated diff.
- Finish with findings (or explicitly none), reviewed scope/revision, validation evidence and remaining gaps. Reuse the PR or delivery summary; create no review register or mandatory receipt.
