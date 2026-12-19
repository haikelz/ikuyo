<script lang="ts">
import { api } from "@/configs/ky";
import { ONLINE_WINDOW_SECONDS, formatSince, isOnline } from "@/utils/heartbeat";
import { badgeVariants } from "@ikuyo/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ikuyo/ui/dialog";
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
const lastSeenText = $derived(
  lastSeen === null
    ? ""
    : `${new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(lastSeen * 1000))} WIB`,
);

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
  <Dialog>
    <DialogTrigger
      data-cy="machine-status"
      data-status={online ? "online" : "offline"}
      class={badgeVariants({
        variant: "outline",
        class: "h-8 cursor-pointer border-border bg-card px-3 text-xs font-medium text-foreground shadow-xs hover:bg-accent focus-visible:ring-0",
      })}
    >
      <span class="relative flex size-1.5" aria-hidden="true">
        {#if online}
          <span
            class="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-foreground opacity-75 motion-reduce:animate-none"
          ></span>
        {/if}
        <span
          class="relative inline-flex size-1.5 rounded-full {online ? 'bg-success-foreground' : 'bg-muted-foreground'}"
        ></span>
      </span>
      {online ? "Online" : `Offline since ${formatSince(elapsedSeconds)}`}
    </DialogTrigger>
    <DialogContent data-cy="machine-status-dialog" class="sm:max-w-lg">
      <DialogHeader class="pr-10">
        <DialogTitle class="text-lg leading-tight">Machine status</DialogTitle>
        <DialogDescription>
          Whether my home machine is online right now, and when it last checked in.
        </DialogDescription>
      </DialogHeader>
      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
        <dt class="text-muted-foreground">Status</dt>
        <dd class="font-medium text-foreground">{online ? "Online" : "Offline"}</dd>
        <dt class="text-muted-foreground">Last check-in</dt>
        <dd class="text-foreground">
          {lastSeenText}
          <span class="block text-muted-foreground">{formatSince(elapsedSeconds)}</span>
        </dd>
      </dl>
      <p class="text-sm text-muted-foreground">
        The machine checks in every minute and counts as online while its last check-in is
        {ONLINE_WINDOW_SECONDS / 60} minutes old or less. If it stops checking in, this status
        shows offline with the time since its last check-in.
      </p>
    </DialogContent>
  </Dialog>
{/if}
