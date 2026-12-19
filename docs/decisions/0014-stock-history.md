# 0014 Use an external API for IHSG history

Date: 2026-12-17

## Status

Accepted

## Context

The five-index chart reads `GET /api/v1/ihsg/markets` from `ekel-backend`.
The [IHSG history API](https://github.com/fzn0x/idx/tree/main/web) serves daily
`^JKSE` candles, but its live responses do not allow cross-origin browser reads
and its symbol validation does not accept the chart's China and Saudi tickers.

## Decision

Use a Cloudflare Pages Function in Ikuyo to fetch the API's five-year daily
history. The function reads the API origin from the `STOCK_API_URL` environment
variable and requests a fixed path and query. Preserve the fetch time and each
candle's trading date. Only `/api/stock` runs on Pages Functions. The HTML routes
remain static, and the Svelte chart still reads the other four markets from
`ekel-backend`. The chart uses that endpoint's Indonesia dataset if the API is
unavailable.

## Alternatives Considered

1. Fetch from the Astro island. The API has no browser CORS support.
2. Migrate all five indexes at once. The API cannot serve two of their current
   ticker symbols.
3. Fetch the API at build time. The chart would stay stale until a rebuild.
4. Change the provider in `ekel-backend`. This would leave the API URL
   outside Ikuyo.

## Consequences

Pages deployments must include the root `functions/` directory and set
`STOCK_API_URL`. Without it the function returns 502 and the chart uses the
existing backend. Static-only hosts such as Astro preview and the Docker image
continue using the existing backend. The upstream caches daily history, so the
chart may show a fetch time older than the page visit.
