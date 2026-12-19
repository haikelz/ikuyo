import { afterAll, afterEach, expect, spyOn, test } from "bun:test";
import { onRequestGet, onRequestPost } from "../functions/api/status";
import { formatSince, isOnline } from "../apps/web/src/utils/heartbeat";

const env = {
  TURSO_DATABASE_URL: "ikuyo-test.example.test",
  TURSO_AUTH_TOKEN: "test-turso-token",
  HEARTBEAT_TOKEN: "test-heartbeat-token",
};

// Turso returns one result per statement, then a close result. Rows belong to the second statement.
function pipeline(rows: Array<Array<{ type: string; value?: string }>> = []) {
  return Response.json({
    results: [
      { type: "ok", response: { type: "execute", result: { cols: [], rows: [] } } },
      { type: "ok", response: { type: "execute", result: { cols: [], rows } } },
      { type: "ok", response: { type: "close" } },
    ],
  });
}

const now = () => Math.floor(Date.now() / 1000);
const upstream = spyOn(globalThis, "fetch");
afterEach(() => upstream.mockClear());
afterAll(() => upstream.mockRestore());

test("rejects heartbeats that do not carry the heartbeat token", async () => {
  const response = await onRequestPost({
    request: new Request("https://ekel.dev/api/status", { method: "POST" }),
    env,
  });

  expect(response.status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});

test("stores the current Unix time in seconds for an authorized heartbeat", async () => {
  upstream.mockResolvedValueOnce(pipeline());
  const before = now();

  const response = await onRequestPost({
    request: new Request("https://ekel.dev/api/status", {
      method: "POST",
      headers: { Authorization: "Bearer test-heartbeat-token" },
    }),
    env,
  });

  const after = now();
  const [url, init] = upstream.mock.calls[0] ?? [];
  const body = JSON.parse(String(init?.body));
  const stored = Number(body.requests[1].stmt.args[0].value);

  expect(response.status).toBe(204);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(url).toBe("https://ikuyo-test.example.test/v2/pipeline");
  expect(init?.headers).toMatchObject({ Authorization: "Bearer test-turso-token" });
  expect(stored).toBeGreaterThanOrEqual(before);
  expect(stored).toBeLessThanOrEqual(after);
});

test("returns the stored heartbeat time without caching it", async () => {
  upstream.mockResolvedValueOnce(pipeline([[{ type: "integer", value: "1000" }]]));

  const response = await onRequestGet({ env });
  const body = (await response.json()) as { lastSeen: number; now: number };

  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(body.lastSeen).toBe(1000);
  expect(body.now).toBeGreaterThanOrEqual(now() - 5);
});

test("reports no heartbeat yet when the table has no row", async () => {
  upstream.mockResolvedValueOnce(pipeline());

  const response = await onRequestGet({ env });

  expect(await response.json()).toMatchObject({ lastSeen: null });
});

test("returns an uncached failure when Turso is unavailable", async () => {
  upstream.mockResolvedValueOnce(new Response(null, { status: 500 }));

  const response = await onRequestGet({ env });

  expect(response.status).toBe(502);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});

test("counts the machine online up to two minutes after its last beat", () => {
  expect(isOnline(0)).toBe(true);
  expect(isOnline(120)).toBe(true);
  expect(isOnline(121)).toBe(false);
});

test.each([
  [59, "59 seconds ago"],
  [60, "1 minute ago"],
  [3_599, "59 minutes ago"],
  [3_600, "1 hour ago"],
  [86_399, "23 hours ago"],
  [86_400, "1 day ago"],
  [364 * 86_400 + 86_399, "364 days ago"],
  [365 * 86_400, "1 year ago"],
  [2 * 365 * 86_400 + 1, "2 years ago"],
])("formats %i elapsed seconds as %s", (seconds, text) => {
  expect(formatSince(seconds)).toBe(text);
});
