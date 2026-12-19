type Env = {
  TURSO_DATABASE_URL: string;
  TURSO_AUTH_TOKEN: string;
  HEARTBEAT_TOKEN: string;
};

type Cell = { type: string; value?: string };
type Statement = { sql: string; args?: number[] };

const noStore = { "Cache-Control": "no-store" };

const createTable = {
  sql: "CREATE TABLE IF NOT EXISTS machine_heartbeat (id INTEGER PRIMARY KEY CHECK (id = 1), last_seen INTEGER NOT NULL)",
};

// Runs statements in one Turso pipeline request and returns each statement's rows.
async function run(env: Env, statements: Statement[]): Promise<Cell[][][]> {
  const host = env.TURSO_DATABASE_URL.replace(/^(libsql|https?):\/\//, "");
  const url = `https://${host}/v2/pipeline`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.TURSO_AUTH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [
        ...statements.map(({ sql, args = [] }) => ({
          type: "execute",
          stmt: {
            sql,
            args: args.map((value) => ({ type: "integer", value: String(value) })),
            want_rows: true,
          },
        })),
        { type: "close" },
      ],
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Turso returned HTTP ${response.status}`);

  const payload = (await response.json()) as {
    results: Array<{ type: string; response?: { result?: { rows: Cell[][] } } }>;
  };
  return statements.map((_, index) => {
    const result = payload.results[index];
    if (result?.type !== "ok") throw new Error("Turso query failed");
    return result.response?.result?.rows ?? [];
  });
}

// POST from the home machine's timer. Each call stores the current Unix time in seconds.
export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> {
  if (
    !env.HEARTBEAT_TOKEN ||
    request.headers.get("Authorization") !== `Bearer ${env.HEARTBEAT_TOKEN}`
  ) {
    return new Response(null, { status: 401, headers: noStore });
  }

  const now = Math.floor(Date.now() / 1000);
  await run(env, [
    createTable,
    {
      sql: "INSERT INTO machine_heartbeat (id, last_seen) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET last_seen = excluded.last_seen",
      args: [now],
    },
  ]);
  return new Response(null, { status: 204, headers: noStore });
}

// GET from the homepage. The browser computes online state and elapsed time from these values.
export async function onRequestGet({ env }: { env: Env }): Promise<Response> {
  try {
    const [, rows] = await run(env, [
      createTable,
      { sql: "SELECT last_seen FROM machine_heartbeat WHERE id = 1" },
    ]);
    const lastSeen = rows[0]?.[0]?.value === undefined ? null : Number(rows[0][0].value);
    return Response.json({ lastSeen, now: Math.floor(Date.now() / 1000) }, { headers: noStore });
  } catch (error) {
    console.warn("Machine heartbeat unavailable", error);
    return Response.json(
      { error: "Machine heartbeat unavailable" },
      { status: 502, headers: noStore },
    );
  }
}
