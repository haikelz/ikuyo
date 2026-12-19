# Design

## Application Flow and Contract

At `/api/stock`, Ikuyo's Pages Function requests
`/api/history?interval=1d&period=5y&symbol=%5EJKSE` from the origin in the
`STOCK_API_URL` environment variable. The function checks the `idx.history.v1`
envelope and maps usable OHLCV candles into the existing market DTO. It
preserves the API's fetch time and each candle's trading date. It rejects stale
or unusable responses without caching the failure. The function does not pass
browser query parameters upstream. A missing `STOCK_API_URL` returns 502.

The chart requests both feeds in parallel. A usable Ikuyo response replaces
only Indonesia's dataset; otherwise the chart keeps the legacy market feed.
Static assets bypass the function. The legacy endpoint and cache are unchanged.

## Alternatives

See [ADR 0014](../../decisions/0014-stock-history.md) for the browser and
all-index alternatives.
