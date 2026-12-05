# Combined activity stats — Design

## Domain Model

No new domain model or persisted data. Preserve the existing WakaTime response
type and GitHub contribution parser.

## Application Flow

1. Astro fetches the existing WakaTime all-time and last-seven-days summaries
   during static generation, retaining its warning alert when the backend is
   unavailable.
2. A client-only Svelte contribution graph fetches public all-years data from
   the accepted third-party provider after hydration.
3. Provider failure or invalid data remains local to the graph and does not
   hide WakaTime data.

## Interface Contract

- Public stats route: /stats/.
- Previous /wakatime/ URL should redirect to /stats/ if static-host routing
  supports it without weakening canonical metadata.
- GitHub provider remains
  https://github-contributions-api.jogruber.de/v4/haikelz?y=all.
- No credentials, cookies, proxy, or private contribution data.
- The graph appears only on /stats/ and has no open-to-work badge.

## Data Model

No tables, migrations, persistence, or retention changes.

## UI / Platform Impact

- Keep one page title and an editorial column layout.
- Present GitHub and WakaTime as clearly named sections, with independent
  loading and unavailable states.
- Keep the graph's internal horizontal scrolling at 375px; prevent page-level
  horizontal overflow at 375px, 768px, and 1280px.
- Update the footer link, canonical URL, Open Graph route title, and public
  route coverage.

## Observability

Do not log provider payloads or introduce new tracking.

## Alternatives Considered

1. Reimplementing the graph or adding another API client was rejected; reuse
   the existing validated Svelte island.
2. Moving either provider fetch into a new backend or build-time GitHub fetch
   was rejected; preserve the accepted client-side GitHub decision and existing
   static WakaTime behavior.
