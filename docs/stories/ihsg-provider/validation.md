# Validation

## Proof Strategy

Use fixture responses to test candle mapping and feed selection independently
of network availability. Run the built site with Wrangler, with `IHSG_API_URL`
bound, to test the real Pages Function and inspect the chart on mobile, tablet,
and desktop.

## Commands

- `bun run lint:biome`: passed.
- `bunx biome check functions/api/ihsg.ts tests/ihsg-function.test.ts apps/web/cypress/e2e/ihsg.cy.ts apps/web/public/_routes.json`: passed.
- `bunx tsc --ignoreConfig --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --skipLibCheck functions/api/ihsg.ts`: passed.
- `bun test tests/ihsg-function.test.ts`: six tests passed. The tests cover the
  fixed query, the origin read from `IHSG_API_URL`, exchange-local dates, fetch
  time, and uncached failures for stale, empty, monthly, redirected, and
  rate-limited responses.
- `WRANGLER_SEND_METRICS=false IHSG_API_URL=<value from apps/web/.env> bunx wrangler@4.175.0 pages dev apps/web/dist --ip 127.0.0.1 --port 8788 --compatibility-date 2026-12-17 --persist-to .amp/in/ihsg-pages/wrangler --binding IHSG_API_URL=<value>`:
  served static HTML and the Pages Function together.
- From `apps/web`, `ELECTRON_EXTRA_LAUNCH_ARGS=--ozone-platform=headless bunx cypress run --config baseUrl=http://127.0.0.1:8788 --spec cypress/e2e/ihsg.cy.ts`:
  all four tests passed.
- Before the rename of the source label, the full Cypress suite on the built
  preview passed: 15 specs, 80 passed, six pending, zero failed. The rename
  changed only the IHSG spec and the source label, and the IHSG spec was rerun.

## Acceptance Evidence

- `curl -fsS 'http://127.0.0.1:8788/api/ihsg?symbol=WRONG'` returned Indonesia
  from `IHSG_API_URL`, with source `IHSG API (IHSG)` and 1,200 candles. The
  caller's query did not affect the upstream request.
- The rendered `/ihsg/` page shows the `IHSG API (IHSG)` badge and live values,
  and contains no provider name in its HTML.
- `curl -fsS 'https://backend.ekel.dev/api/v1/ihsg/markets'` returned no
  candles for any of the legacy datasets. Browser tests used fixtures to verify
  that this change preserves the legacy market selection and fallback paths.
- The Pages runtime was verified locally. No production deployment or hosting
  configuration change was made. The `ekel-backend` worktree is clean.
