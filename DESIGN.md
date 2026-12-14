# Ikuyo Design System

## 1. Atmosphere & Identity

Ikuyo uses the guestbook design system from `guestbook.ekel.dev`: a quiet,
app-like interface with one indigo accent, on warm paper neutrals in light mode
and cool slate in dark mode. Content sits
in a single 42rem column; lists sit flat on the canvas under a heading row with
a count pill, divided by hairlines. Typography sets Lora serif
titles over Inter body text, with hierarchy from the serif, weight, and muted
color more than size. Surfaces stay flat apart from one soft panel shadow and
the neutral, blurred fades at the top and bottom edges of the viewport. The
guestbook is built with HeroUI on React; Ikuyo ports its tokens and patterns to
Astro, Svelte, and Tailwind CSS without either runtime.

## 2. Color

Use semantic tokens for every interface color. The guestbook's own palette
(`--gb-*`) maps onto the shadcn token names that `@ikuyo/ui` reads.

| Role        | Token                | Guestbook      | Light                    | Dark                     |
| ----------- | -------------------- | -------------- | ------------------------ | ------------------------ |
| Canvas      | `--background`       | `--gb-page`    | `oklch(0.96 0.012 85)`   | `oklch(0.16 0.01 260)`   |
| Content     | `--foreground`       | `--gb-ink`     | `oklch(0.21 0.02 260)`   | `oklch(0.95 0.005 255)`  |
| Panel       | `--card`             | `--gb-surface` | `oklch(0.975 0.008 85)`  | `oklch(0.195 0.012 260)` |
| Overlay     | `--popover`          | overlay        | `oklch(0.975 0.008 85)`  | `oklch(0.22 0.012 260)`  |
| Raised      | `--secondary`        | `--gb-raised`  | `oklch(0.935 0.012 85)`  | `oklch(0.24 0.012 260)`  |
| Hover       | `--accent`           | `--gb-hover`   | `oklch(0.93 0.014 85)`   | `oklch(0.25 0.014 260)`  |
| Muted text  | `--muted-foreground` | `--gb-muted`   | `oklch(0.5 0.02 258)`    | `oklch(0.7 0.015 258)`   |
| Divider     | `--border`           | `--gb-divider` | `oklch(0.89 0.014 85)`   | `oklch(0.28 0.014 260)`  |
| Field edge  | `--input`            | `--gb-input`   | `oklch(0.865 0.016 85)`  | `oklch(0.32 0.014 260)`  |
| Accent      | `--primary`, `--ring`| `--gb-accent`  | `oklch(0.51 0.2 268)`    | `oklch(0.7 0.15 270)`    |
| Danger      | `--destructive`      | `--gb-danger`  | `oklch(0.6 0.21 25)`     | `oklch(0.66 0.2 25)`     |

- Light mode departs from the guestbook's near-white slate for eye comfort: a
  warm paper canvas (`#f5f1e9`), no pure-white surface, and less blue light.
  Ink, muted text, and the accent keep WCAG AA (4.5:1) on every light surface;
  the lowest pair is muted text on `--accent` at 4.88:1. `theme-color` and the
  web manifest use the canvas hex.
- `--accent` is the hover fill, as in shadcn; the brand accent is `--primary`.
- Info, success, and warning pairs stay for alerts and market data and sit on
  the same hue family; status never relies on color alone.
- Selection uses the accent at 22%; the caret uses the accent.
- Charts use `--chart-1` through `--chart-10`.
- **Every border is dashed.** `base.css` sets `--tw-border-style: dashed` and
  `border-style: dashed` on `*`, `::before`, and `::after`, which covers both
  Tailwind width utilities (`border`, `border-t`, `border-s`, `border-y`) and
  borders written in raw CSS (`hr`, blockquote rules, prose table cells). No
  call site sets a border style, so `border-solid` must not appear in the
  source. Width-0 utilities (`border-none`, `border-0`) and transparent
  borders keep their own meaning; they paint nothing either way.
- **Two surfaces draw no border at all:** the navigation bar (in both its
  blended and scrolled states, including its avatar, sheet, and theme menu)
  and the works-row thumbnails. Both rely on their fill, blur, and shadow to
  read as surfaces.

## 3. Typography

- Fonts: Inter (variable, 100 to 900) for body and
  interface text; Lora (variable, 400 to 700) for titles; Geist Mono for code
  only; Noto Naskh Arabic for Arabic display text. Load real weights; never
  rely on synthesized bold. Inter also loads `latin-ext` for the owner's name
  pronunciation, /ˈhīkəl/, in the home and About intros.
- Scale: Tailwind's default type scale, unmodified.
- Body: 16px (`text-base`) with 1.625 line-height (`leading-relaxed`).
- Titles: `h1`, `h2`, and dialog titles (`role="heading"` at levels 1 and 2)
  set in Lora at weight 500 with balanced wrapping and no negative tracking.
  Row titles (`h3`) stay in Inter.
- Page title: `text-2xl`, `md:text-3xl`, `leading-tight`.
- Panel and section titles: Lora `text-lg`, `leading-snug`.
- Row titles: Inter 16px medium.
- Labels above a title: 14px medium muted text. Never uppercase, never mono.
- Secondary text (row summaries, positions, highlights, dates): 14px
  (`text-sm`) muted; only row titles take full-strength ink. Dates and counts
  use `tabular-nums`.
- Tertiary text (tags, stacks, count pills): 12px (`text-xs`) muted.
- Nothing renders below 12px: chart axes, contribution labels, legends, and
  tooltips use `text-xs` too.
- 16px reading text (intros, bios, page descriptions, article prose):
  `leading-reading` (1.8). 14px row text (summaries, highlights, tool
  descriptions, guestbook messages): `leading-relaxed` (1.625); at 1.8 the
  lines inside a list item sit almost as far apart as the items.
- Descriptions justify at every width with `hyphens-auto`: page header
  descriptions, the homepage intro, the About bio, row summaries, tool
  descriptions, Experience highlights, and article paragraphs and list items.
  Leave `text-pretty` off them; it shortens lines that justify then
  stretches. Titles, headings, metadata, and code stay left-aligned.
- Descriptions and article prose fill their row or column with no width cap;
  a cap left a blank strip beside the justified edge.
- Works rows on phones put the thumbnail beside the title only; the
  description and stack run under both at full row width, so justified lines
  keep their word gaps small.
- Arabic text uses `.arabic-font`, the loaded Noto Naskh Arabic (400 to 700),
  and never takes letter-spacing; tracking breaks the joins between letters.
- Metadata separates items with a middle dot (·), date ranges use an en dash
  (–), and dates read day, month, year: `d MMM yyyy` in lists and
  `d MMMM yyyy` on detail pages.
- Article headings: Lora semibold on an em scale (h1 1.75em, h2 1.25em, h3
  1.125em, h4 1em). Article links are muted links (see Buttons and links);
  quotes use a 2px divider rule without quote marks.

## 4. Spacing & Layout

- One centered column, `max-w-2xl` (42rem), with 16px gutters on phones and
  24px from `sm`. No page card or frame wraps the content. `/photos` drops the
  cap so the gallery fills the viewport less its gutters.
- Page header: 16px top padding on phones and 32px from `sm` below the
  navigation, 24px bottom padding; content follows directly.
- Stack panels with a 24px gap. Panel rows pad 16px vertically and align to the
  column edges with no side padding.
- The footer spans the full viewport with a top divider, 64px above it, and
  its content aligns to the column. It sits on the canvas above the bottom
  edge fade (`relative z-40`), so its text stays sharp at the end of the page. On phones the copyright and links stack
  and center; from `sm` they split left and right.

## 5. Components

### Panel

- **Structure:** `Panel.astro` draws no card: no border, fill, shadow, or
  radius. A heading row (`h2`, 12px below it, divider under it) carries an
  optional count pill and an optional "View all" link. Rows separate
  themselves with a top border that the first row drops.
- **Rows:** `WorkRow`, `NoteRow`, and experience and role rows. A topline puts
  the title at the left and the date at the right; it stacks on phones. Titles
  are 16px medium title links that turn accent on hover and draw a 1px
  underline in from the left. The row itself has no hover state: its divider
  and position stay fixed, so scanning a list never shifts it.
- **Guestbook:** `GuestbookEntries` uses the same flat list: a "Messages"
  heading row with a count pill, then rows divided by hairlines, with no card.
- **Use for:** every list of records. Free text and prose stay outside panels.

### Page header

- `PageHeader.astro`: muted label, page title, and a muted, justified
  description across the column.
- Notes, Works, and Experience detail pages use the same `PageHeader`, with
  the record's description, then `ArticleMeta.astro`: a metadata line (author,
  `<time>` date, reading time, Preview and Source; for an experience, the role
  and its dates) and `#tag` links between hairlines (an experience's stack,
  linked when a note shares the tag). Experiences then list numbered
  highlights directly under the metadata band, whose bottom hairline is the
  list's first divider.

### Buttons and links

- Buttons: 8px radius (`rounded-md`), 14px medium, `transition-colors`. Outline
  buttons sit on the panel surface; ghost buttons are muted text with a hover
  fill.
- No link is underlined; `base.css` sets `no-underline` on every `a`, and
  each role shows hover with color instead:
  - **Title links** name a row or a destination in full-strength ink and
    turn accent on hover: note, work, experience, and tool titles (on their
    pages, `/tags/*`, the homepage, and About) and the 404 and 500 recovery
    links.
  - **Muted links** are medium muted text that turns full strength on hover,
    at their context's size: 14px for the homepage LinkedIn, GitHub, and
    GitLab links, "View all", and "Read case study"; 12px for every footer
    link; the sentence's size for the guestbook intro link, work Preview and
    Source, and every article link. One rule in `base.css` gives external
    links (`http` URLs off `ekel.dev`) this look, and `.prose a` gives it to
    every article link.
  - **Tags** are muted `#tag` links that turn full strength on hover: 12px
    and 12px apart on note rows and detail pages; 14px on `/tags`, 16px
    apart, with a 24px tap height (`inline-flex min-h-6`).
- Navigation controls (top bar, sheet, avatar, ToC) show state with their
  hover and current fills.
- Links that open a new tab add a small muted ↗ after the label.

### Pills and badges

- Count pills, badges, and chips use the button radius, 8px (`rounded-md`),
  not a full pill: `bg-secondary`, 12px medium muted text. Avatars and status
  dots stay round. Tags are links, not chips (see Buttons and links).

### Navigation bar

- **Structure:** fixed at the top center above the safe area. From `sm` it
  holds the text links (Home, About, Works, Notes, Photos) and the theme toggle as a
  32px ghost icon button.
- **At the top of a page** (scroll under 10px): from `sm` the bar spans the
  content column (`min-width: min(39rem, 100% - 3rem)` on a fit-content bar)
  with links at the left and the toggle at the right, and on phones it spans
  the viewport less 2rem (`min-width: calc(100% - 2rem)`). It has no border
  and no shadow, so it blends into the canvas.
- **Scrolled:** it returns to the pill, as wide as its content: from `sm` the
  min-width drops to 19rem, just under the ~23rem link row, and a hairline
  divider fades in before the toggle; on phones it drops to 6rem, just under
  the ~7rem avatar and controls. Both gain `shadow-panel`; neither draws a
  border in any state.
- **Phones (below `sm`):** the bar holds the owner's 28px round GitHub avatar
  linking home at the left, and the theme toggle and a 32px "Open menu" ghost
  button at the right. It is anchored to the right gutter (`margin-right: 1rem`),
  so the scrolled pill sits at the top right and shrinks toward it; from `sm`
  the bar is centered. The button opens a top sheet titled "Menu" that lists the same
  links as 44px rows with the current page marked; choosing a link closes it.
- **No shared primitives in the bar:** the navbar hydrates on every page, so
  its menu sheet is a native modal `<dialog>` and its theme toggle a small
  menu button (`role="menu"`, arrow keys, Escape) styled like the overlay
  surface below. Neither loads bits-ui or tailwind-merge; pages without
  other islands ship about 72 KB of gzipped JavaScript.
- **Surface:** the guestbook topbar recipe: page color at 85%, a 12px backdrop
  blur (with the `-webkit-` prefix Safari before 18 needs, which Tailwind
  does not emit), and a 10px radius in both states. It carries no border: the
  scrolled state is marked by `shadow-panel` alone. Apart from the edge fades,
  this is the only blurred surface.
- **Edge fades:** `EdgeFade.astro` draws a fixed, non-interactive strip
  (`z-40`), 4rem plus the safe area, at the top and bottom of the viewport.
  - A progressive blur: five backdrop-blur layers (1, 2, 4, 8, 16px), each
    masked to a band 20% closer to the edge, so the blur grows toward the edge
    without visible steps. Touch devices (`hover: none`) skip the blur
    layers and keep only the tint: recompositing ten blurred full-width
    layers on every scroll frame stutters on mid-range phone GPUs.
  - A tint of `--background` that eases in on a smoothstep curve, from clear
    on the page side to the full canvas at the edge.
  - Scroll drives the opacity: each strip reaches full strength once 120px of
    page lies past its edge (`--fade`, set on each strip; a custom property
    on `<html>` would restyle the whole page every scroll frame). At the top of a page the top strip is invisible, and at the end
    the bottom strip is gone, so neither covers the first or last lines at
    rest. Without JavaScript neither shows.
  - Opacity sits on each layer, never the wrapper, since an ancestor with
    opacity would cut off the backdrop the blurs read.
  - The footer and the ToC button paint above the bottom strip.
- **States:** links are 14px medium muted text with a 6px radius, a hover
  fill, and a raised fill plus full-strength text and `aria-current="page"`
  for the current page.
- **Motion:** the bar hides on scroll down and returns on scroll up. Its
  position, min-width, and shadow share one 300ms transition.
  Animating min-width, a plain length, keeps the shrink smooth in every
  browser. Reduced motion removes the transition.

### Alerts, fields, dialogs, and sheets

- Alerts: info for loading or unavailable data, warning for stale or partial
  data, destructive for failed requests.
- Fields use `--input` edges and the accent caret and focus.
- Dialogs, sheets, select menus, and chart tooltips use the overlay surface:
  `--popover`, a divider border, and `shadow-panel`. The `@ikuyo/ui`
  `DialogContent` (10px radius), `SheetContent`, and `SelectContent` carry it,
  so call sites set layout only, never the surface. The navbar's native menu
  sheet and theme menu repeat the same classes by hand. Every dialog and sheet
  shares the primitives' overlay: black at 80% with a light blur.

### Charts

- The contribution graph and the market index chart frame their plots,
  skeletons, and empty states with a divider border and the 8px control
  radius (`rounded-md`). Data marks (contribution cells, legend swatches,
  crosshair markers) stay square.

### Error pages

- 404 and 500 list recovery links as rows: a 14px medium muted label over a
  16px medium title that turns accent on hover, like every other title link.

### Table of contents

- Notes, Works, and Experience detail pages fill the column. At `2xl` a fixed `w-56` rail
  sits outside it; below `2xl` a labelled button opens the sheet. Section
  links stay quiet and gain contrast on hover and focus.

### Photo gallery

- `/photos` shows the gallery alone, with a visually hidden `h1`. A
  right-aligned `ToggleGroup` (`type="single"`, 32px items, Square grid and
  Bento grid) sits above it. The active item (`data-state="on"`) takes the
  raised fill and full-strength text, like the current nav link; pressing it
  again keeps it chosen.
- Square tiles (default) crop each photo to `aspect-square` with
  `object-cover`. Bento is the masonry layout that keeps each photo's shape.
  Both use 2 columns on phones, 3 from `md`, 4 from `lg`, and a 16px gap, so
  switching never changes the column count.
- The choice persists in `localStorage` (`photos-layout`) as a per-browser
  convenience.
- Photo grids inside notes and works keep their 4:3 tiles. Every photo and
  video poster shows in color, unframed, with the same 10% black scrim on
  hover and no zoom.
- Every grid opens the Lightbox as a slideshow of its own photos.

### Lightbox

- `Lightbox.svelte` is the one viewer for photos and videos: `Photo`,
  `PhotoGrid` (notes, works, and `/photos`), and `Video` all open it. It sits
  on the `@ikuyo/ui` Dialog, so the shared overlay (black at 80% with a light
  blur), focus trap, scroll lock, Escape, and close button come from the
  primitive.
- The media centers on the overlay at its own ratio (`object-contain`), up to
  the viewport less 16px (32px from `sm`). Clicking beside it closes the
  viewer.
- With more than one item it is a slideshow: below the media sit 32px outline
  icon buttons for previous, play or pause, and next, around a `n / total`
  counter on the canvas. The arrow keys step, and both ends wrap. Play
  advances every 4 seconds and stops when the viewer closes; it is off by
  default.
- Closing returns focus to the tile of the last item shown.

### Code block

- Static syntax highlighting, 14px mono, a compact filename and language
  toolbar with Copy and Wrap buttons, and an explicit expand action for long
  snippets. No client-side highlighter.

## 6. Motion & Interaction

- Two durations. Color runs 150ms, Tailwind's default, so color transitions
  set no duration class. Opacity, layout, and transform run 300ms. Dialog and
  sheet enter and exit animations keep the primitives' timing.
- Transitions name their properties; no `transition-all`. Nothing zooms on
  hover.
- Route changes use Astro's `ClientRouter` and native view transitions,
  styled in `src/styles/animations.css`:
  - The page is the root snapshot (the viewport); `<body>` carries no
    transition name, so a scrolled page never slides from its scroll offset.
  - Forward: the old page fades out while lifting 8px (160ms, ease-in); the
    new page rises 16px into place (360ms, `cubic-bezier(0.22, 1, 0.36, 1)`,
    60ms delay). Back (`data-astro-transition="back"`) reverses both
    directions.
  - The nav bar is its own snapshot (`site-nav`) and swaps without fading.
    The edge fades belong to the page snapshot, which keeps their blur.
    The current-page fill is a separate `nav-pill` snapshot that slides to
    the new link in 360ms; link labels (`nav-<id>` names, listed one by one
    because Firefox and older Safari lack `view-transition-class`) sit above it.
  - Browsers without View Transitions (Firefox before 144, Safari before 18,
    older Chromium) get the same fill slide from `Navbar.svelte`, which keeps
    the old fill's rect on `astro:before-swap` and animates the new one from
    it with the Web Animations API. The page itself swaps without the rise.
  - Content inside the page never staggers in.
- `prefers-reduced-motion` removes transitions and every view-transition
  animation.

## 7. Depth & Surface

- Three levels: page canvas, card (`--card` plus `shadow-panel`, now only the
  scrolled navigation bar), overlay (`--popover` plus
  `shadow-panel`). `shadow-panel` is the only elevation shadow; outline
  controls keep the hairline `shadow-xs`.
- Lists of notes, works, experiences, and guestbook messages sit on the
  canvas; dividers, not cards, separate their rows.
- Blur appears only on the navigation bar, the edge fades, and the
  dialog and sheet overlay. Gradients appear only in the edge fades' masks and
  tint.

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- Target WCAG 2.2 AA: semantic landmarks, one `h1`, contrast-safe token pairs,
  keyboard-reachable links and controls.
- Focus: a 2px accent outline with a 2px offset on every focusable element.
  The global rule lives in `@layer base`, so a utility can replace it, but only
  with another visible indicator; never ship `outline-none` alone.
- Keep status meaning available in text or iconography as well as color.
- Preserve responsive layouts and reduced-motion behavior.

### Accepted Debt

- The guestbook's HeroUI components are React; Ikuyo reproduces their look
  through `@ikuyo/ui` Svelte primitives and Tailwind classes, so upstream
  HeroUI updates do not flow in.
