<script lang="ts">
// A plain menu button instead of the bits-ui Select: the navbar hydrates on every page, and the
// Select brought floating-ui, tailwind-merge, and the dialog stack with it.
import { Check, LaptopMinimal, Moon, Sun } from "lucide-svelte";
import { onMount, tick } from "svelte";

type Theme = "light" | "dark" | "system";

const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: LaptopMinimal },
] as const;

let theme = $state<Theme>("system");
let open = $state(false);
let root: HTMLDivElement;
let trigger: HTMLButtonElement;
let menu = $state<HTMLDivElement>();

const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)");

function apply(next: Theme) {
  theme = next;
  const dark = next === "dark" || (next === "system" && prefersDark().matches);
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", next);
  } catch {}
}

const items = () => [...(menu?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];

async function show(focus: "selected" | "first" | "last" = "selected") {
  open = true;
  await tick();
  const list = items();
  const selected = options.findIndex((option) => option.value === theme);
  list[focus === "first" ? 0 : focus === "last" ? list.length - 1 : Math.max(0, selected)]?.focus();
}

function hide(returnFocus = true) {
  open = false;
  if (returnFocus) trigger.focus();
}

function choose(value: Theme) {
  apply(value);
  hide();
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    show(event.key === "ArrowDown" ? "first" : "last");
  }
}

function onMenuKeydown(event: KeyboardEvent) {
  const list = items();
  const index = list.indexOf(document.activeElement as HTMLElement);
  const move = (to: number) => {
    event.preventDefault();
    list[(to + list.length) % list.length]?.focus();
  };

  if (event.key === "ArrowDown") move(index + 1);
  else if (event.key === "ArrowUp") move(index - 1);
  else if (event.key === "Home") move(0);
  else if (event.key === "End") move(list.length - 1);
  else if (event.key === "Escape") {
    event.preventDefault();
    hide();
  } else if (event.key === "Tab") hide(false);
}

onMount(() => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {}
  apply(saved === "light" || saved === "dark" || saved === "system" ? saved : "system");

  const media = prefersDark();
  const onSystemChange = () => {
    if (theme === "system") apply("system");
  };
  const onPointerDown = (event: PointerEvent) => {
    if (open && !root.contains(event.target as Node)) hide(false);
  };

  media.addEventListener("change", onSystemChange);
  document.addEventListener("pointerdown", onPointerDown);

  return () => {
    media.removeEventListener("change", onSystemChange);
    document.removeEventListener("pointerdown", onPointerDown);
  };
});
</script>

<div bind:this={root} class="relative flex items-center">
  <button
    bind:this={trigger}
    type="button"
    aria-label="Theme mode"
    aria-haspopup="menu"
    aria-expanded={open}
    data-cy="theme-toggle"
    onclick={() => (open ? hide() : show())}
    onkeydown={onTriggerKeydown}
    class="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:bg-accent aria-expanded:text-foreground"
  >
    {#if theme === "light"}
      <Sun size={18} aria-hidden="true" />
    {:else if theme === "dark"}
      <Moon size={18} aria-hidden="true" />
    {:else}
      <LaptopMinimal size={18} aria-hidden="true" />
    {/if}
  </button>
  {#if open}
    <div
      bind:this={menu}
      role="menu"
      aria-label="Theme"
      tabindex="-1"
      onkeydown={onMenuKeydown}
      class="theme-menu absolute top-full right-0 z-50 mt-2 min-w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-panel"
    >
      {#each options as option}
        {@const Icon = option.icon}
        <button
          type="button"
          role="menuitemradio"
          aria-checked={theme === option.value}
          aria-label={`Use ${option.label.toLowerCase()} theme`}
          data-cy={`theme-${option.value}`}
          tabindex="-1"
          onclick={() => choose(option.value)}
          class="relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-left text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground aria-checked:font-medium"
        >
          <Icon size={16} aria-hidden="true" />
          <span>{option.label}</span>
          {#if theme === option.value}
            <Check class="absolute right-2 size-3.5" aria-hidden="true" />
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .theme-menu {
    animation: theme-menu-in 120ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes theme-menu-in {
    from {
      opacity: 0;
      transform: translateY(-4px) scale(0.98);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .theme-menu {
      animation: none;
    }
  }
</style>
