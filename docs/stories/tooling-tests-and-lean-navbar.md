# Working tests, CI, lean navbar, and experience pages

## Status

implemented, partially validated

## Lane

normal

## Product Contract

The standard checks (`lint:biome`, `astro check`, `astro build`, Cypress) run
locally and in CI, every page loads only the JavaScript its islands need, and
Experience detail pages share the detail-page header with Notes and Works.

## Relevant Product Docs

- `DESIGN.md` (Navigation bar, Page header, Overlay surface, Table of contents)
- `AGENTS.md` (Validation)

## Acceptance Criteria

- `bun run test:web` builds the site, serves `dist` with
  `astro preview --ignore-lock` (Astro 7 backgrounds the server when it
  detects an agent; the flag keeps it in the foreground), and runs Cypress
  without npm.
- Cypress's Electron runs with `--ozone-platform=headless`: on a Wayland
  session the hidden window never painted, so `requestAnimationFrame`, view
  transitions, and `cy.screenshot()` all stalled.
- `.github/workflows/ci.yml` runs lint, type check and build, and the
  end-to-end suite on pushes to `master` and on pull requests.
- `node_modules` matches the lockfile (TypeScript 6.0.3), so `astro check`
  runs.
- Biome runs from the repository root and inside each package: a root
  `biome.json` holds the shared preset and the package configs extend it.
  `moon.yml`, `PhotoGrid.svelte`, `OpenToWorkBadge.svelte`, `vite.d.ts`, and
  the OG route are clean.
- The navbar imports nothing from `@ikuyo/ui`: the phone menu is a native
  modal `<dialog>` and the theme toggle a menu button. Islands import
  `@ikuyo/ui/<component>` instead of the barrel, and the dialog and sheet
  close buttons use lucide's `X` instead of Hugeicons.
- Experience detail pages render `PageHeader` (description) and
  `ArticleMeta` (role and dates, stack tags), then the highlights, and put the
  table of contents in the floating slot.

## Validation

| Layer | Expected proof |
| --- | --- |
| Integration | `bun run lint:biome`; `astro check`; `astro build`; JS per page |
| E2E | `bun run test:web` |
| Platform | Phone menu and theme menu at 375 and 1280px; CI run on GitHub |

## Harness Delta

`scripts/bin/harness-cli` is still missing. Installing the pinned
`harness-cli-v0.1.17` Linux binary from its GitHub release (checksum matched)
was declined by the session's permission check, so the owner needs to run the
install; no intake, proof, or trace rows were recorded.

## Evidence

- JavaScript referenced by each page (raw / gzip), before and after:
  `/notes/`, `/works/`, `/about/`: 413 / 133 KB to 197 / 72 KB. Home:
  416 / 134 KB to 331 / 116 KB. Note detail: 460 / 151 KB to 378 / 135 KB.
  Experience detail: 333 / 118 KB. The Hugeicons swap saved only about 1 KB:
  what remains on those pages is the bits-ui dialog itself (badge dialog,
  table of contents sheet).
- `astro check`: 0 errors. `astro build`: passed, 94 pages.
- `bun run lint:biome`: passes in both packages.
- Stale specs updated to the current site: removed routes (`/now`, `/uses`,
  `/design-system`) swapped for `/about`, `/tools`, `/guestbook`, and an
  experience page; the "Haikel (海克尔)" title suffix; trailing-slash
  experience links read from the homepage; four personal projects on the
  homepage (owner change in `a3de8bd`); the removed homepage banner; the
  table of contents sheet on the right; the native menu and theme menu; a
  classic scrollbar in the pill position check; a half-pixel scroll in the job
  preferences dialog.
- `bun run test:web` (build, then the whole suite): 15 specs, 83 passing,
  6 pending (calendar tests skipped while the homepage has no calendar),
  0 failing, in 4:41.
- Screenshots at 375, 768, and 1280px: the theme menu stays inside the
  viewport under its button; the phone menu opens as a top sheet with the
  current page marked; the Experience page shows header, metadata band, and
  highlights with the band's hairline as the list's first divider.
- `astro check`: 0 errors after the rewrite; `bun run lint:biome`: clean.
- Not run: the GitHub Actions workflow itself (it runs on the next push), and
  real Safari or Firefox for the native dialog and menu.
