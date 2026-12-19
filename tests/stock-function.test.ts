import { afterAll, afterEach, expect, spyOn, test } from "bun:test";
import { onRequestGet } from "../functions/api/stock";

const env = { STOCK_API_URL: "https://ihsg.example.test" };

const candle = {
  time: "2026-08-25T00:30:00+07:00",
  open: 8054,
  high: 8132,
  low: 7971,
  close: 8121.25,
  volume: 123_456,
};

const history = {
  schema: "idx.history.v1",
  fetched_at: "2026-08-25T03:45:00Z",
  stale: false,
  data: {
    symbol: "^JKSE",
    period: "5y",
    interval: "1d",
    candles: [{ ...candle, close: null }, candle],
  },
};

const upstream = spyOn(globalThis, "fetch");
afterEach(() => upstream.mockClear());
afterAll(() => upstream.mockRestore());

test("fetches fixed daily IHSG history from STOCK_API_URL and preserves exchange dates and source time", async () => {
  upstream.mockResolvedValueOnce(Response.json(history));

  const response = await onRequestGet({ env });

  expect(upstream.mock.calls[0]?.[0]).toBe(
    "https://ihsg.example.test/api/history?interval=1d&period=5y&symbol=%5EJKSE",
  );
  expect(upstream.mock.calls[0]?.[1]?.redirect).toBe("manual");
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    code: "ID",
    label: "Indonesia",
    title: "IDX Composite (IHSG)",
    symbol: "IHSG",
    source: "Stock API (IHSG)",
    fetchedAt: "2026-08-25T03:45:00Z",
    data: [
      { date: "2026-08-25", open: 8054, high: 8132, low: 7971, close: 8121.25, volume: 123_456 },
    ],
  });
});

test.each([
  ["redirected", () => Response.redirect("https://example.com/")],
  ["rate-limited", () => new Response(null, { status: 429 })],
  ["stale", () => Response.json({ ...history, stale: true })],
  ["monthly", () => Response.json({ ...history, data: { ...history.data, interval: "1mo" } })],
  ["empty", () => Response.json({ ...history, data: { ...history.data, candles: [] } })],
])("returns an uncached failure for %s history", async (_label, makeResponse) => {
  upstream.mockResolvedValueOnce(makeResponse());

  const response = await onRequestGet({ env });

  expect(response.status).toBe(502);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});
