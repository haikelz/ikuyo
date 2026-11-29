# Mobile scroll performance

## Status

implemented, partially validated

## Lane

normal

## Product Contract

Scrolling stays smooth on mid-range phones (reported on a vivo V25e, Helio G99
with a Mali-G57 GPU) without changing the site's look on desktop.

## Relevant Product Docs

- `DESIGN.md` (Navigation bar: Edge fades)

## Acceptance Criteria

- The edge fade script sets `--fade` on each strip, not custom properties on
  `<html>`, so a scroll frame no longer restyles the whole document.
- Touch devices (`hover: none`) hide the ten backdrop-blur layers and keep the
  tint; desktop keeps the progressive blur.
- The reading progress listener is passive and runs at most once per frame.
- The Sentry browser SDK reports errors only: `sentry.client.config.ts`
  replaces the injected default, which ran Session Replay (buffering every
  session at `replaysOnErrorSampleRate: 1.0`) and tracing. The integration
  also sets `excludeDebugStatements` and `excludeTracing`.

## Design Notes

- Tried and dropped: `"sideEffects"` in `packages/ui/package.json` split the
  221 KB `ui` chunk into smaller files but cut the homepage's full JS graph
  only from 415 KB to 401 KB raw, and gzip grew from 133 KB to 137 KB.
- Session Replay and performance tracing are gone from production; re-adding
  them is a choice to make in `sentry.client.config.ts`.

## Validation

| Layer | Expected proof |
| --- | --- |
| Integration | `bun run lint:biome`; `astro build`; bundle size per page |
| E2E | Edge fades at 375 and 1280px; `work-details.cy.ts` |
| Platform | Scroll a long note on the vivo V25e |

## Harness Delta

`scripts/bin/harness-cli` is still missing, so no intake, proof, or trace rows
were recorded. In headless Cypress on this machine `requestAnimationFrame`
never fires, which also explains the `cy.screenshot()` timeouts and the
scroll-driven navigation failures on the unchanged baseline.

## Evidence

- Sentry chunk (`page.*.js`): 287 KB to 94 KB. JS referenced directly by the
  homepage: 318 KB to 125 KB raw (44 KB gzip).
- `astro build`: passed. `bun run lint:biome`: only the pre-existing
  `moon.yml` and `PhotoGrid.svelte` errors.
- Temporary Cypress spec with a timer in place of `requestAnimationFrame`:
  at 375 and 1280px the top strip goes 0 to 1 and the bottom 1 to 0 when
  scrolled to the end and back, with nothing written to `<html>`. 2 passing;
  spec removed. `work-details.cy.ts`: 2 passing.
- Not run: a check on the vivo V25e itself.
