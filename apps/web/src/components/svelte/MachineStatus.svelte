<script lang="ts">
import { api } from "@/configs/ky";
import { formatSince, isOnline } from "@/utils/heartbeat";
import { badgeVariants } from "@ikuyo/ui/badge";
import { onMount } from "svelte";

type StatusResponse = { lastSeen: number | null; now: number };

let lastSeen = $state<number | null>(null);
let loaded = $state(false);
let now = $state(Date.now());
// Offset between the server clock and this browser's clock, so elapsed time stays right.
let clockOffsetMs = 0;

const elapsedSeconds = $derived(
  lastSeen === null ? 0 : Math.max(0, Math.floor((now + clockOffsetMs) / 1000) - lastSeen),
);
const online = $derived(isOnline(elapsedSeconds));

async function load() {
  try {
    const data = await api.get("/api/status", { retry: 0, timeout: 7000 }).json<StatusResponse>();
    clockOffsetMs = data.now * 1000 - Date.now();
    lastSeen = data.lastSeen;
    loaded = true;
  } catch {
    loaded = false;
  }
}

onMount(() => {
  load();
  const clock = setInterval(() => {
    now = Date.now();
  }, 1000);
  const refresh = setInterval(load, 30_000);
  return () => {
    clearInterval(clock);
    clearInterval(refresh);
  };
});
</script>

{#if loaded && lastSeen !== null}
  <span
    data-cy="machine-status"
    data-state={online ? "online" : "offline"}
    class={badgeVariants({
      variant: "outline",
      class: "h-8 border-border bg-card px-3 text-xs font-medium text-foreground shadow-xs",
    })}
  >
    <span
      class="size-1.5 rounded-full {online ? 'bg-success-foreground' : 'bg-muted-foreground'}"
      aria-hidden="true"
    ></span>
    {online ? "Online" : `Offline since ${formatSince(elapsedSeconds)}`}
  </span>
{/if}
