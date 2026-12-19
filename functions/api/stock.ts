import type { StockPoint, MarketDataset } from "../../apps/web/src/types";

type Env = { STOCK_API_URL: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function parseMarket(payload: unknown): MarketDataset {
  if (!isRecord(payload) || payload.schema !== "idx.history.v1" || payload.stale !== false) {
    throw new Error("Invalid or stale IHSG history");
  }

  const { data, fetched_at: fetchedAt } = payload;
  if (
    typeof fetchedAt !== "string" ||
    !Number.isFinite(Date.parse(fetchedAt)) ||
    !isRecord(data) ||
    data.symbol !== "^JKSE" ||
    data.interval !== "1d" ||
    data.period !== "5y" ||
    !Array.isArray(data.candles)
  ) {
    throw new Error("Unexpected IHSG history metadata");
  }

  const points: StockPoint[] = [];
  for (const candle of data.candles) {
    if (!isRecord(candle)) continue;

    const { time, open, high, low, close, volume } = candle;
    if (
      typeof time !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T/.test(time) ||
      !Number.isFinite(Date.parse(time)) ||
      !isPrice(open) ||
      !isPrice(high) ||
      !isPrice(low) ||
      !isPrice(close)
    ) {
      continue;
    }

    points.push({
      date: time.slice(0, 10),
      open,
      high,
      low,
      close,
      volume: isPrice(volume) ? volume : 0,
    });
  }
  if (points.length === 0) throw new Error("IHSG API returned no usable IHSG candles");

  return {
    code: "ID",
    label: "Indonesia",
    title: "IDX Composite (IHSG)",
    symbol: "IHSG",
    source: "Stock API (IHSG)",
    fetchedAt,
    data: points,
  };
}

export async function onRequestGet({ env }: { env: Env }): Promise<Response> {
  try {
    const url = new URL("/api/history", env.STOCK_API_URL);
    url.search = new URLSearchParams({ interval: "1d", period: "5y", symbol: "^JKSE" }).toString();

    const response = await fetch(url.href, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`IHSG API returned HTTP ${response.status}`);

    const payload: unknown = await response.json();
    return Response.json(parseMarket(payload), {
      headers: { "Cache-Control": "public, max-age=60" },
    });
  } catch (error) {
    console.warn("Stock history unavailable", error);
    return Response.json(
      { error: "Stock history unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
