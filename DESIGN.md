# Design System: Tidycn Documentation Site

**Structural reference:** [Seeds — Sprout Social Design System](https://seeds.sproutsocial.com/)
**Applies to:** `apps/playground` (tidycn.com) — every page: Home, Docs, Components, Gallery, Classes.
**Does not apply to:** the registry components themselves (`registry/ui/*`, `registry/styles/*`). Those keep upstream shadcn/ui tokens so that what you see in a demo is what you install.

---

## 1. Visual Theme & Atmosphere

Tidycn's documentation site is a **calm, tactile editorial developer hub**: warm off-white reading surfaces, dark charcoal-gray typography, a single **Terracotta Orange** accent, and deep **Warm Charcoal** bands for statements, code blocks, and the footer. The feeling is *"a printed manual for people who ship"* — warm, restrained, and borderless.

The layout follows Seeds' structure — a top bar with section links and an active bottom bar, a full-bleed dark statement band on the home page, square-cornered primary calls to action, and a left documentation sidebar that only appears inside docs — while using Tidycn's own warm palette and borderless surface contrast.

**Key characteristics**
- **Strict 3-step type scale.** Only three sizes (`48px`, `24px`, `16px`) and three weights (`700`, `600`, `400`). Nothing smaller than `16px`. No uppercase eyebrow labels.
- **Warm off-white + charcoal rhythm.** Soft off-white and warm-stone surfaces alternate with full-bleed Warm Charcoal bands. No heavy divider lines or boxed cards.
- **One accent, used sparingly.** Terracotta Orange (`#d44d2b`) appears only on primary CTAs, the active nav indicator, link hovers, and "Tidycn" highlights in comparisons.
- **Crisp geometry, no pills.** Primary CTAs are square-cornered; cards, filter tabs, and inputs use small 4–8px radii. No pill shapes (`rounded-full`) anywhere in the chrome.
- **Code is first-class.** Monospace is IBM Plex Mono at `16px`; code surfaces sit on Warm Charcoal (`#1d1c1b`) in both modes.
- **Generous section rhythm.** 80–128px between major home-page sections; 40–64px inside docs.
- **Both color modes are real.** Dark mode re-maps every surface to warm charcoal neutrals while Terracotta Orange stays fixed.

---

## 2. Color Palette & Roles

Site-level tokens are prefixed `--site-*` and exposed to Tailwind as `brand-*`, `band-*`, `ink-*`, and `surface-*`. shadcn tokens (`--background`, `--primary`, …) stay neutral so registry demos look like what users install.

### Brand accent
- **Terracotta Orange** (`#d44d2b`) — the single accent. Primary CTA background, active top-nav underline bar, focus rings on chrome, brand mark tile.
- **Burnt Rust** (`#b83e1f`) — hover/pressed state of Terracotta Orange buttons; accessible orange text on light off-white surfaces.
- **Ember Coral** (`#f06f4b`) — orange text/links on Warm Charcoal bands and in dark mode.
- **Warm Blush** (`#f9e3db` light / `#3a1e16` dark) — soft tinted highlight surface for active sidebar items and icon tiles.

### Statement & code surfaces
- **Warm Charcoal** (`#1d1c1b`) — full-bleed "Own your components" band, footer, and all code blocks / install fields. Identical in light and dark mode.
- **Raised Charcoal** (`#2b2927`) — nested panels inside a dark band (code cards, copy button hover).
- **Ember Coral** (`#f06f4b`) — `$` prompt and link hover on dark bands.
- **Warm Stone Text** (`#c8c4bc`) — secondary copy and code text on dark bands.

### Reading surfaces (light mode)
- **Warm Off-White** (`#f5f4f1`) — primary page background and cards on stone bands.
- **Warm Stone** (`#eae8e3`) — alternate section background, cards on off-white, sidebar, search inputs, inactive filter tabs, inline code background.
- **Lifted Paper** (`#fbfaf8`) — component demo stage background.
- **Hairline Stone** (`#dbd8d1`) — sticky header bottom hairline only.
- **Charcoal Ink** (`#262626`) — headlines, nav links, strong text (dark gray, softer than pure black).
- **Dark Gray Ink** (`#404040`) — body paragraphs.
- **Slate Gray** (`#636363`) — secondary/meta text, card descriptions, sidebar counts.
- **Quiet Gray** (`#888682`) — placeholder text and tertiary labels.

### Reading surfaces (dark mode)
- **Deep Charcoal** (`#161514`) — page background.
- **Soft Charcoal** (`#21201e`) — alternate sections, cards, sidebar, search inputs.
- **Raised Charcoal** (`#2b2927`) — raised surfaces and hover states.
- **Dark Hairline** (`#383532`) — sticky header hairline.
- **Warm Cream Ink** (`#f0eee9`) — headlines; `rgba(240, 238, 233, 0.8)` — body text.
- **Warm Gray** (`#a39f98`) — secondary/meta text; **Muted Ash** (`#78746e`) — quiet text.

### Functional states (system feedback only)
- **Alert Red** (`#d94336`) — errors, destructive hints.
- **Ochre** (`#e09f1f`) — warnings.
- **Slate Blue** (`#2e64b8`) — informational callouts.

---

## 3. Typography Rules

**Primary family:** system UI stack — `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`.
**Code family:** **IBM Plex Mono** (Google Fonts, weights 400/500/600) with fallbacks `Menlo, Monaco, Consolas, monospace`.

### Scale (strict 3 sizes, 3 weights, no small text)
| Role | Size / line | Weight | Notes |
| --- | --- | --- | --- |
| Title | 48px / 54px | 700 (`bold`) | Hero headline, page titles, statement headings, big stat numbers. Tracking `-0.015em`. |
| Heading | 24px / 32px | 600 (`semibold`) | Section headings, card titles, doc `h2`s, brand wordmark. Tracking `-0.01em`. |
| Body | 16px / 24px | 400 (`normal`) / 600 (`semibold`) | All body copy, navigation, buttons, filter tabs, sidebar items, code, captions, and footer text. |

### Rules
- **Minimum font size is 16px.** Never use 11px, 12px, 13px, or 14px in site chrome.
- **No eyebrows.** Start sections directly with their heading — no uppercase micro-labels above titles.
- **Sentence case** for every headline, heading, button, and link. Title case only for component names in indexes ("Alert Dialog") and the product name.
- **No trailing periods** on card titles or short headings.
- Paragraph measure: `max-width: 65ch` for body text.
- Links in running text: underlined, `Charcoal Ink`, hover → Terracotta Orange. Links on dark bands: white → Ember Coral on hover.
- Numbers in stat blocks are set in IBM Plex Mono 700 at 48px for scannability.

---

## 4. Component Styling (site chrome)

### Top navigation bar
- Height 80px (64px under 768px). Warm Off-White in light mode, Deep Charcoal in dark mode, 1px bottom hairline.
- Left: Tidycn horizontal logo lockup (`brand/tidycn-logo-v3-light.svg` on light, `brand/tidycn-logo-v3-dark.svg` on dark, 32–36px height).
- Center-left: section links — **Home, Docs, Components, Gallery, Classes** — 16px/600 `Charcoal Ink`. Active link gets a **4px Terracotta Orange bar flush with the bottom edge**. Hover: text → Terracotta Orange.
- Right: utility links at 16px/400 `Slate Gray` (GitHub, Sponsor) plus borderless color-mode toggle (36px square, 4px radius, `Warm Stone` hover).

### Brand CTA button (primary)
- Terracotta Orange (`#d44d2b`) background, white text, 16px/600, padding **16px 24px**, **0px radius**, no border, `transition: all 0.2s`.
- Hover: Burnt Rust (`#b83e1f`). Focus-visible: 2px Terracotta Orange ring offset 2px.
- Secondary variant: transparent background, 2px `Charcoal Ink` border (white on dark bands), same padding, hover → Terracotta Orange.
- Rule: at most **one** primary CTA per view; everything else is secondary or a text link with a `›` chevron.

### Text link with chevron
- 16px/600 `Charcoal Ink`, trailing `›`, no underline; hover → Terracotta Orange and chevron shifts 2px right.

### Cards (component index, feature grid)
- **No borders.** Separation comes from surface contrast (`Warm Stone` card on `Warm Off-White` page; `Warm Off-White` card on `Warm Stone` band), **8px radius**, padding 24px. No shadow at rest.
- Hover (when the whole card is a link): 2px translateY(-2px), `0 8px 24px rgba(29,28,27,0.08)` shadow.
- Anatomy: optional 48px icon tile → 24px/600 title → 16px/400 description in `Slate Gray` → chevron link pinned to the bottom. No status pills.

### Stat block
- Number in IBM Plex Mono 700 at 48px, label below in 16px/400 `Slate Gray`. Grouped 4-up in a clean grid — no vertical divider lines.

### Documentation sidebar (Docs & Components only)
- 272px wide, sticky, full viewport height minus header, `Warm Stone` surface (`Soft Charcoal` in dark). **No border.**
- Group labels: 16px/600 `Charcoal Ink` with a mono count at right.
- Items: 16px/400, padding 6px 12px, 4px radius. Hover: `Lifted Paper` (`Raised Charcoal` in dark). **Active: Warm Blush background + Burnt Rust text** (dark `#3a1e16` bg + Ember Coral text).
- Search field at top: 40px tall, 4px radius, `Warm Off-White` fill (no border at rest), 16px text, search icon left.

### Install-command field
- Warm Charcoal (`#1d1c1b`) background, 6px radius, IBM Plex Mono 16px `Warm Stone Text`, `$` prompt in `Ember Coral`, copy button on the right. Same in both modes.

### Comparison panels (Upstream vs Tidycn)
- Two equal columns on ≥1024px. Each panel: **borderless** `Warm Stone` frame (8px radius, 6px padding) with a flat text label ("Upstream · shadcn/ui Base UI" vs "Tidycn · .tcn-*") above an inset `bg-background` stage (6px radius).

### Filter tabs (no pills, no borders)
- 16px/600, padding 8px 14px, **4px radius** (never `rounded-full`). Inactive: `Warm Stone` fill, `Charcoal Ink`. Active: `Charcoal Ink` background, `Warm Off-White` text.

### Footer
- Warm Charcoal (`#1d1c1b`), 64px vertical padding, no horizontal divider lines. Wordmark + one-line description in `Warm Stone Text` 16px, link columns in white 16px, sponsor line + Buy-me-a-coffee button, copyright in `Quiet Gray` 16px.

---

## 5. Layout Principles

### Page shell
- **Max content width 1200px**, horizontally centered, 24px side padding (16px under 640px).
- Full-bleed bands (Warm Charcoal, Warm Stone) break out of the container and re-center their content inside it.
- Home has **no sidebar**. Docs and Components use a `272px | 1fr` grid; Gallery and Classes are full width with a sticky sub-toolbar for filters.

### Spacing scale (8px base)
`2 · 4 · 8 · 12 · 16 · 24 · 32 · 40 · 64 · 80 · 110 · 128`
- Inside components: 8/12/16.
- Between related blocks: 24/32.
- Between docs sections: 40/64.
- Between home sections: 110 desktop / 64 mobile. Hero band: 128px vertical padding desktop / 64 mobile.

### Alignment & hierarchy
- Everything left-aligned.
- Visual weight comes from **scale, Warm Off-White / Warm Stone surface contrast, and Warm Charcoal bands**, not from borders, shadows, or gradients.
- Each page starts with: title (48px/700) → lead paragraph (16px/400) → (optional) primary CTA. No eyebrows.

---

## 6. Design System Notes for Contributors & Agents

### Token mapping (Tailwind v4 `@theme`)
| Tailwind utility | Token | Light | Dark |
| --- | --- | --- | --- |
| `bg-brand` / `text-brand` | `--site-brand` | #d44d2b | #d44d2b |
| `bg-brand-strong` / `text-brand-strong` | `--site-brand-strong` | #b83e1f | #f06f4b |
| `bg-brand-soft` | `--site-brand-soft` | #f9e3db | #3a1e16 |
| `bg-band` | `--color-band` | #1d1c1b | #1d1c1b |
| `bg-band-raised` | `--color-band-raised` | #2b2927 | #2b2927 |
| `text-band-accent` | `--color-band-accent` | #f06f4b | #f06f4b |
| `text-band-muted` | `--color-band-muted` | #c8c4bc | #c8c4bc |
| `bg-surface` | `--site-surface` | #f5f4f1 | #161514 |
| `bg-surface-alt` | `--site-surface-alt` | #eae8e3 | #21201e |
| `bg-surface-raised` | `--site-surface-raised` | #fbfaf8 | #2b2927 |
| `border-line` | `--site-line` | #dbd8d1 | #383532 |
| `text-ink` | `--site-ink` | #262626 | #f0eee9 |
| `text-ink-body` | `--site-ink-body` | #404040 | rgba(240,238,233,.8) |
| `text-ink-muted` | `--site-ink-muted` | #636363 | #a39f98 |
| `text-ink-quiet` | `--site-ink-quiet` | #888682 | #78746e |

### Incremental iteration
1. Change one surface or component at a time; keep the token table above as the only source of color.
2. Never introduce a second accent. Use **scale or Warm Charcoal bands** for emphasis, not a new hue.
3. Preserve neutral shadcn tokens inside demo panels — registry components must render as they ship.
