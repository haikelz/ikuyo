<script lang="ts" module>
// Browsers without View Transitions (Firefox before 144, Safari before 18, older Chromium) swap the
// page instantly, so the current-page fill would jump. Its rect is kept here before the swap and the
// new fill slides from it after the island mounts (FLIP).
let pillFrom: DOMRect | null = null;

if (typeof document !== "undefined" && !("startViewTransition" in document)) {
  document.addEventListener("astro:before-swap", () => {
    pillFrom = document.querySelector("[data-nav-pill]")?.getBoundingClientRect() ?? null;
  });
}
</script>

<script lang="ts">
// No @ikuyo/ui here: this island hydrates on every page, and the bits-ui Sheet and tailwind-merge
// were most of the JavaScript each page loaded. The menu is a native <dialog>; classes never
// conflict, so joining them is enough.
import { Menu, X } from "lucide-svelte";
import { onMount } from "svelte";
import ToggleTheme from "./ToggleTheme.svelte";

let { currentPath } = $props();

const navList = [
  { id: 0, path: "/", label: "Home", cy: "home-btn" },
  { id: 1, path: "/about", label: "About", cy: "about-btn" },
  { id: 2, path: "/works", label: "Works", cy: "works-btn" },
  { id: 3, path: "/notes", label: "Notes", cy: "notes-btn" },
  { id: 4, path: "/photos", label: "Photos", cy: "photos-btn" },
];

const isActive = (path: string) =>
  path === "/" ? currentPath === "/" : currentPath.includes(path);

const linkState = (active: boolean) =>
  active
    ? "bg-secondary text-foreground"
    : "text-muted-foreground hover:bg-accent hover:text-foreground";

const cn = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(" ");

let menuOpen = $state(false);

function modal(dialog: HTMLDialogElement) {
  dialog.showModal();
  dialog.querySelector<HTMLElement>("[aria-current=page]")?.focus();
}

let menuButton: HTMLButtonElement;

function closeMenu() {
  menuOpen = false;
}

// Safari does not focus a button on click, so the dialog has nothing to hand focus back to.
function onMenuClose() {
  closeMenu();
  menuButton.focus();
}
let isVisible = $state(true);
let atTop = $state(true);
let lastScrollY = $state(0);
let ticking = $state(false);

function handleScroll() {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      atTop = currentScrollY < 10;

      if (atTop) {
        isVisible = true;
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        isVisible = false;
      } else if (currentScrollY < lastScrollY) {
        isVisible = true;
      }

      lastScrollY = currentScrollY;
      ticking = false;
    });

    ticking = true;
  }
}

function slidePill() {
  const from = pillFrom;
  pillFrom = null;
  const pill = document.querySelector<HTMLElement>("[data-nav-pill]");
  if (!from || !pill || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const to = pill.getBoundingClientRect();
  if (!to.width || (from.left === to.left && from.width === to.width)) return;

  pill.animate(
    [
      {
        transformOrigin: "0 0",
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
      },
      { transformOrigin: "0 0", transform: "none" },
    ],
    { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
}

onMount(() => {
  atTop = window.scrollY < 10;
  slidePill();
  window.addEventListener("scroll", handleScroll, { passive: true });

  return () => {
    window.removeEventListener("scroll", handleScroll);
  };
});
</script>

<!-- Route changes keep the bar as its own view-transition snapshot, so it never fades with the page.
     At the top of a page the bar spans the column with no border or shadow and blends into the canvas;
     once the page scrolls it shrinks back to the bordered pill, on phones and from sm alike. Phones
     anchor the bar to the right gutter, so the pill shrinks toward the right; from sm it stays centered. The bar is
     fit-content and a min-width holds it at the column width; animating min-width (a plain length)
     shrinks it in every browser.
     ponytail: each scrolled min-width sits just under its pill's content width (phones 6rem under ~7rem
     for avatar, toggle, and menu; sm 19rem under ~23rem for the links) so the shrink runs for most of the
     transition; if the content ever gets narrower than that floor, the pill keeps the floor and the
     controls sit at its right edge. -->
<nav
  aria-label="Primary"
  style="view-transition-name: site-nav"
  class={cn(
    "fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-50 mr-4 ml-auto flex w-fit items-center justify-between gap-1 rounded-lg border bg-background/85 py-1 pr-1 pl-1.5 backdrop-blur-[12px] [-webkit-backdrop-filter:blur(12px)] transition-[translate,min-width,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:mx-auto sm:py-0 sm:pl-0",
    atTop
      ? "min-w-[calc(100%-2rem)] border-transparent shadow-none sm:min-w-[min(39rem,calc(100%-3rem))]"
      : "min-w-24 border-border shadow-panel sm:min-w-76",
    isVisible ? "translate-y-0" : "-translate-y-[calc(100%+2rem)]",
  )}
>
  <a href="/" aria-label="Home" class="shrink-0 rounded-full no-underline sm:hidden">
    <img
      src="https://avatars.githubusercontent.com/u/77146709?v=4&s=64"
      alt=""
      width="28"
      height="28"
      class="size-7 rounded-full border border-border object-cover"
    />
  </a>
  <ul class="m-0 hidden list-none items-center gap-0.5 p-1 sm:flex">
    {#each navList as item}
      {@const active = isActive(item.path)}
      <li>
        <a
          data-cy={item.cy}
          href={item.path === "/" ? "/" : `${item.path}/`}
          aria-current={active ? "page" : undefined}
          class={cn(
            "relative block rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap no-underline transition-colors",
            active ? "text-foreground" : linkState(false),
          )}
        >
          <!-- The current-page fill is its own snapshot; between routes it slides to the new link.
               Labels keep their own snapshots and sit above it (see animations.css). Without View
               Transitions, slidePill() runs the same slide; the links set no stacking context, so the
               fill's -z-10 keeps it under every label, not just its own. -->
          {#if active}
            <span
              aria-hidden="true"
              data-nav-pill
              class="absolute inset-0 -z-10 rounded-md bg-secondary"
              style="view-transition-name: nav-pill"
            ></span>
          {/if}
          <span style="view-transition-name: nav-{item.cy}">{item.label}</span>
        </a>
      </li>
    {/each}
  </ul>
  <div class="flex items-center gap-0.5">
    <!-- The divider hugs the toggle so it rides the shrinking edge, and fades in with the pill. -->
    <span
      class={cn(
        "mr-0.5 hidden h-5 w-px shrink-0 bg-border transition-opacity duration-300 motion-reduce:transition-none sm:block",
        atTop ? "opacity-0" : "opacity-100",
      )}
      aria-hidden="true"
    ></span>
    <ToggleTheme />
    <button
      type="button"
      bind:this={menuButton}
      data-cy="menu-btn"
      aria-label="Open menu"
      aria-haspopup="dialog"
      aria-expanded={menuOpen}
      onclick={() => (menuOpen = true)}
      class="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:bg-accent aria-expanded:text-foreground sm:hidden"
    >
      <Menu class="size-4" aria-hidden="true" />
    </button>
    {#if menuOpen}
      <!-- Escape closes the dialog through keydown as well as natively, so a second press after
           Chrome's cancel cooldown, or a scripted key, still closes it; onMenuClose hands focus
           back to the menu button. A click on the backdrop lands on the dialog itself, since the
           panel fills it. -->
      <dialog
        use:modal
        aria-labelledby="site-menu-title"
        onclose={onMenuClose}
        onkeydown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.currentTarget.close();
        }}
        onclick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        class="site-menu m-0 mb-auto max-h-dvh w-full max-w-none rounded-b-lg border-b border-border bg-popover p-0 pt-[env(safe-area-inset-top)] text-sm text-popover-foreground shadow-panel"
      >
        <div class="relative">
          <div class="px-5 pt-5 pb-2">
            <h2 id="site-menu-title" class="m-0 font-sans text-lg leading-8 font-medium">Menu</h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onclick={(event) => event.currentTarget.closest("dialog")?.close()}
            class="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-md border border-border bg-card shadow-xs transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X class="size-4" aria-hidden="true" />
          </button>
          <ul class="m-0 flex list-none flex-col gap-0.5 px-3 pt-0 pb-4">
            {#each navList as item}
              {@const active = isActive(item.path)}
              <li>
                <a
                  href={item.path === "/" ? "/" : `${item.path}/`}
                  aria-current={active ? "page" : undefined}
                  onclick={closeMenu}
                  class={cn(
                    "block rounded-md px-2 py-2.5 text-base font-medium no-underline transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                    linkState(active),
                  )}
                >
                  {item.label}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      </dialog>
    {/if}
  </div>
</nav>

<style>
  .site-menu::backdrop {
    background: rgb(0 0 0 / 0.8);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
  }

  .site-menu[open] {
    animation: site-menu-in 200ms ease-in-out;
  }

  .site-menu[open]::backdrop {
    animation: site-menu-fade 200ms ease-in-out;
  }

  @keyframes site-menu-in {
    from {
      opacity: 0;
      transform: translateY(-2.5rem);
    }
  }

  @keyframes site-menu-fade {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .site-menu[open],
    .site-menu[open]::backdrop {
      animation: none;
    }
  }
</style>
