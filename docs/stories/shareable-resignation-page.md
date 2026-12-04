# US-RESIGN Shareable resignation page

## Status

Changed; validation is partial because external services are unavailable in the build environment.

## Lane

normal

## Product Contract

A static `/resign` page provides a concise, professional resignation message that Haikel can share as a stable link.

## Relevant Product Docs

- `docs/product/website.md`

## Acceptance Criteria

- `/resign/` renders a clear first-person resignation announcement suitable to share with colleagues.
- The message stays neutral and avoids inventing a company, recipient, reason, or final working date.
- The page uses the site's shared layout, typography, semantic structure, and responsive content width.
- The page has a descriptive title and canonical URL.

## Design Notes

- Static Astro route composed with the existing `Layout` and `PageHeader`.
- No client-side interaction or new content schema is needed.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | Not applicable |
| Integration | Astro production build includes `/resign/` |
| E2E | Not required for this static copy page |
| Platform | Not applicable |
| Release | Not requested |

## Harness Delta

None.

## Evidence

`bun run --cwd apps/web build` ran Astro diagnostics successfully (0 errors, 0 warnings, 4 existing hints), but the production build exited with code 1 when `/photos` prerender could not fetch from ImageKit. Fontsource and Sentry also reported network failures. The failed build did not emit `dist/resign/index.html`, so static output for the new route remains unverified.
