# Navbar animation across browsers

## Status

implemented, partially validated

## Lane

normal

## Product Contract

The navbar's motion (scroll hide and shrink, the current-page fill sliding
between routes, the frosted surface) looks the same in Chromium, Firefox, and
Safari, including versions without View Transitions.

## Relevant Product Docs

- `DESIGN.md` (Navigation bar, Motion)

## Acceptance Criteria

- Without `document.startViewTransition`, the current-page fill slides from
  the old link to the new one (FLIP with the Web Animations API, 360ms, same
  easing), and stays put under reduced motion.
- Links set no stacking context, so the sliding fill stays under every label.
- Label snapshots are raised by name, not by `view-transition-class`.
- The navbar and `.modal-blur` declare `-webkit-backdrop-filter`.

## Validation

| Layer | Expected proof |
| --- | --- |
| Integration | `bun run lint:biome`; `astro build` |
| E2E | Fallback slide in Electron with View Transitions removed; native path in Firefox |
| Platform | Safari 17 or older and an older Android browser |

## Harness Delta

`scripts/bin/harness-cli` is still missing; no intake, proof, or trace rows.
New friction: headless Electron here reports `prefers-reduced-motion: reduce`,
and a native view transition never finishes, so a ClientRouter click never
navigates. That is the cause of the baseline navigation failures.

## Evidence

- `astro build`: passed, 94 pages; the CSS carries
  `-webkit-backdrop-filter:blur(12px)` and the five named label rules.
- `bun run lint:biome`: only the pre-existing `moon.yml` and
  `PhotoGrid.svelte` errors.
- Temporary Cypress spec, Electron 43, View Transitions removed, rAF shimmed,
  reduced motion stubbed off: the Notes fill gets one animation from
  `translate(-Npx, 0px) scale(...)` to `none`; with reduced motion, none;
  links have `isolation: auto` and the fill `z-index: -10`. 3 passing.
- Temporary Cypress spec, Firefox 161 (native View Transitions): the named
  label rule parses and clicking Notes navigates. 1 passing. Specs removed.
- Not run: real Safari or an older Android browser.
