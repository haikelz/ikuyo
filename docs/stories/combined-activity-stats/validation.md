# Combined activity stats — Validation

## Proof Strategy

Keep the static build independent of GitHub provider availability. Exercise the
GitHub island with deterministic success and failure responses. Confirm WakaTime
build-time failure remains an independent visible fallback. Verify the renamed
route and responsive layout in a production preview.

## Test Plan

| Layer | Cases |
| --- | --- |
| Unit | Astro/Svelte diagnostics and focused Biome checks |
| Integration | /stats/ contains both sections; GitHub valid and invalid responses do not affect WakaTime output |
| E2E | Stats route, footer navigation, legacy redirect, loading, success, provider failure, and keyboard access |
| Platform | 375px, 768px, and 1280px; no page overflow; graph scrolls inside its region |
| Performance | Static build does not request GitHub data; contribution request occurs after hydration |
| Logs/Audit | No credentials or provider payloads logged |

## Fixtures

- Existing deterministic valid and malformed Jogruber responses from
  apps/web/cypress/e2e/github-contributions.cy.ts.
- Built WakaTime page response and its existing unavailable state.

## Commands

- `bun run --cwd apps/web astro check`: passed, 0 errors, 0 warnings, 4
  existing hints.
- `bun run --cwd apps/web lint:biome`: passed, 97 files checked.
- `git diff --check`: passed.
- `bun run --cwd apps/web build`: failed during unrelated `/photos`
  prerender because ImageKit could not be reached; Fontsource and Sentry also
  reported network errors. The build did not emit `dist/stats/index.html`, but
  copied `public/_redirects` into `dist/_redirects`.
- Browser/E2E and responsive inspection: not run.

## Acceptance Evidence

The route and provider boundary pass Astro diagnostics and lint. Production
output and rendered responsive states remain unverified because the site build
stopped at the existing ImageKit dependency before emitting the stats route.
