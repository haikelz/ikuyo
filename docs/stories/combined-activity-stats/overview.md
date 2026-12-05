# Combined activity stats — Overview

## Current Behavior

- The GitHub contribution calendar component is implemented but temporarily
  absent from the homepage.
- WakaTime statistics are rendered at /wakatime/; the static page fetches
  all-time and last-seven-days summaries from the existing backend during build
  and shows an unavailable alert if either request fails.
- The footer links to /wakatime/.

## Target Behavior

- /stats/ presents both the WakaTime summaries and the public GitHub
  contribution calendar.
- The WakaTime page is renamed to /stats/, with metadata and navigation
  updated to match.
- Existing /wakatime/ URLs redirect to /stats/.
- The existing GitHub provider, response validation, loading state, and
  unavailable state remain in use.
- The contribution calendar appears on /stats/ and remains absent from the
  homepage.

## Affected Users

- Visitors viewing Haikel's coding and contribution activity on desktop, tablet,
  and mobile browsers.
- Keyboard and screen-reader users navigating both data views.

## Affected Product Docs

- docs/product/website.md
- docs/decisions/0009-client-side-github-contributions.md

## Non-Goals

- Replacing the contribution provider or adding GitHub authentication.
- Adding private GitHub activity, repository-level statistics, or new metrics.
- Changing the WakaTime backend API or its data model.
