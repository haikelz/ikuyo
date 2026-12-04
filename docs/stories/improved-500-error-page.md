# US-500 Clear server error page

## Status

Changed; production output validation is blocked by unavailable external services.

## Lane

normal

## Product Contract

The `/500` page explains that an unexpected server error occurred and gives visitors clear recovery links.

## Relevant Product Docs

- `docs/product/website.md`
- `DESIGN.md` (Error pages)

## Acceptance Criteria

- The heading and description use clear, natural language and avoid technical blame.
- Visitors can navigate to the homepage or guestbook using the existing recovery links.
- The page remains `noindex` and follows the shared error-page layout and typography.

## Design Notes

- Update the existing static Astro route; no new dependencies or client-side behavior.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | Not applicable |
| Integration | Astro diagnostics and production build |
| E2E | Not required for this copy and route composition change |
| Platform | Not applicable |
| Release | `git diff --check` |

## Harness Delta

None.

## Evidence

Astro diagnostics passed (0 errors, 0 warnings, 4 existing hints). `bun run --cwd apps/web build` exited 1 during unrelated `/photos` prerender because the ImageKit fetch failed; Fontsource and Sentry requests also failed. The build did not emit the `/500` artifact.
