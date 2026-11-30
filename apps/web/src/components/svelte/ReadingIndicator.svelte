<script lang="ts">
import { Progress } from "@ikuyo/ui/progress";
import { onMount } from "svelte";

let width = $state(0);
let mounted = $state(false);

onMount(() => {
  mounted = true;

  if (typeof window === "undefined") return;

  let frame = 0;

  function calculateScrollProgress() {
    frame = 0;
    const el = document.documentElement;
    const scrollTop = el.scrollTop || document.body.scrollTop;
    const scrollHeight = el.scrollHeight || document.body.scrollHeight;
    const percent = (scrollTop / (scrollHeight - el.clientHeight)) * 100;
    width = Number.isFinite(percent) ? percent : 0;
  }

  function schedule() {
    if (frame === 0) frame = requestAnimationFrame(calculateScrollProgress);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  calculateScrollProgress();

  return () => {
    window.removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
  };
});
</script>

{#if mounted}
  <Progress
    value={width}
    max={100}
    aria-label="Reading progress"
    class="fixed top-0 left-0 z-50 h-1 w-full rounded-none bg-transparent"
  />
{/if}
