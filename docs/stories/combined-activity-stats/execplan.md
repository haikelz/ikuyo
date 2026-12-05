# Combined activity stats — Exec Plan

## Goal

Present the GitHub contribution graph with WakaTime statistics on /stats/.

## Scope

In scope:

- Rename the WakaTime route to /stats/.
- Combine both existing stats surfaces on /stats/.
- Update footer, product metadata, sitemap-sensitive route lists, and
  accessibility/responsive coverage.
- Keep the contribution calendar off the homepage.

Out of scope:

- Changing third-party providers, authentication, data ownership, or backend
  APIs.
- Deploying or changing external service configuration.

## Risk Classification

Risk flags:

- External systems.
- Public contracts.
- Cross-platform.
- Existing behavior.
- Weak proof.
- Multi-domain.

Hard gates:

- External provider behavior.

## Work Phases

1. Reuse the existing contribution island and WakaTime build-time fetch.
2. Compose both as separate sections on /stats/.
3. Preserve independent provider fallback states.
4. Update route metadata, footer navigation, and route tests.
5. Run focused tests, Astro checks, Biome, production build, and responsive
   browser checks.
6. Update contracts, proof status, and Harness trace.

## Stop Conditions

Pause for human confirmation if:

- Implementation would require a GitHub token, backend proxy, or private data.
- The host cannot provide the /wakatime/ to /stats/ redirect.
