// The home machine posts a heartbeat once a minute. Two missed beats mean offline.
export const ONLINE_WINDOW_SECONDS = 120;

export function isOnline(elapsedSeconds: number): boolean {
  return elapsedSeconds <= ONLINE_WINDOW_SECONDS;
}

const formatter = new Intl.RelativeTimeFormat("en", { numeric: "always" });

const units = [
  { unit: "year", seconds: 365 * 86_400 },
  { unit: "day", seconds: 86_400 },
  { unit: "hour", seconds: 3_600 },
  { unit: "minute", seconds: 60 },
  { unit: "second", seconds: 1 },
] as const;

// Formats an elapsed time as "59 seconds ago", "3 hours ago", or "1 year ago".
export function formatSince(elapsedSeconds: number): string {
  const { unit, seconds } =
    units.find((candidate) => elapsedSeconds >= candidate.seconds) ?? units[4];
  return formatter.format(-Math.floor(elapsedSeconds / seconds), unit);
}
