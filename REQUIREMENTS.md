# Tidycn Requirements

## 1. Goal

Track upstream `shadcn/ui` **Base UI** components (`@base-ui/react`), replace verbose multi-utility `className` and `cva()` strings with concise, Bootstrap-inspired `.tcn-*` classes, and publish the output as a valid shadcn GitHub Registry (`registry.json`).

- **Primitive target (v1):** Base UI only (`@base-ui/react`).
- **Styles:** One set of components per upstream style listed in `mapping.json` (`upstream.styles`): `base-nova` as `nova`, `base-rhea` as `rhea` and `base-vega` as `vega`. The styles are published side by side in the same registry (see section 7).
- **Distribution:** Direct GitHub Registry (`npx shadcn@latest add <owner>/tidycn/<component>`, or `<owner>/tidycn/<style>/<component>` for a style other than the default). No custom registry server required.

## 2. Class Naming & Prefix Convention

Use the `tcn-` prefix on every generated component class to prevent collisions with Bootstrap or third-party stylesheets.

Follow one uniform Bootstrap-style grammar across all components:

1. **Component root:** `.tcn-<component>` (for example, `.tcn-btn`, `.tcn-card`, `.tcn-modal`, `.tcn-sidebar`).
2. **Component part:** `.tcn-<component>-<part>` (for example, `.tcn-card-header`, `.tcn-card-title`, `.tcn-modal-content`, `.tcn-sidebar-header`).
3. **Variant or modifier:** `.tcn-<component>-<modifier>` (for example, `.tcn-btn-primary`, `.tcn-btn-sm`, `.tcn-btn-destructive`).

### Mapping Rules

- **Direct Bootstrap matches:** Map shadcn slots to Bootstrap equivalents (`button` -> `tcn-btn`, `card` -> `tcn-card`, `dialog` -> `tcn-modal`, `input` -> `tcn-form-control`).
- **Dual alias support:** When shadcn and Bootstrap use different terms for the same variant (for example, `destructive` vs `danger`), emit the shadcn-aligned class in JSX (`tcn-btn-destructive`) and generate both selectors in CSS (`.tcn-btn-destructive, .tcn-btn-danger`).
- **Non-Bootstrap components:** For shadcn components absent from Bootstrap (`command`, `drawer`, `input-otp`, `resizable`, `sheet`, `sidebar`, `sonner`, `calendar`), create consistent `tcn-<slot>` class names following the same root/part/modifier grammar.

## 3. Tailwind v4 & CSS Override Guarantee

1. **Per-component CSS output:** Generate one stylesheet per component (`registry/styles/<component>.css`) and embed the same rules in each `registry.json` item's `css` object so `shadcn add` merges only the styles for installed components.
2. **Optional full bundle:** Generate `registry/styles/tidycn.css` as an optional `registry:style` bundle item for users who want all rules in one file.
3. **Cascade layers:** Wrap all generated `.tcn-*` rules inside `@layer components` so user-supplied Tailwind utilities (`@layer utilities`) always win without `!important`.
4. **Hover and state overrides:** Preserve upstream `:hover`, `:focus-visible`, `[aria-invalid]`, and `[data-*]` rules inside `@layer components`, and expose CSS custom properties (such as `--tcn-btn-bg` with `color-mix(...)`) where surface colors drive hover states. Verify override behavior in `apps/playground` before scaling.
5. **Marker class invariant:** Never place Tailwind v4 marker tokens (`group`, `peer`, `group/*`, `peer/*`, `@container`, `@container/*`) inside `@apply`. Always keep marker tokens in JSX `className` and move only visual/layout utilities to CSS.
6. **Preserve theme tokens:** Reference shadcn CSS variables (`--primary`, `--card`, `--radius`, `--card-spacing`, etc.) via Tailwind utilities inside `@apply` so dark mode and custom themes continue working untouched.

## 4. Zero Logic Drift

Never alter:

- `@base-ui/react` primitive imports or JSX element structure
- Exported symbols (`buttonVariants`, `badgeVariants`, `VariantProps`, etc.)
- Accessibility attributes (`aria-*`, `role`) or `data-slot` / `data-*` attributes
- TypeScript prop interfaces, default prop values, or `{...props}` forwarding
- `cn(...)` wrapping with the user's `className` prop

## 5. Deterministic AST Transforms & Dynamic Expressions

All code transformations must run through `ts-morph` driven by a version-controlled `mapping.json`.

- **Hash-based drift detection:** Store the SHA-256 hash of each upstream utility string in `mapping.json` (one per style, under `hashes`) and in each style's `upstream-snapshot.json`. When upstream updates utility strings for a mapped slot, regenerate CSS automatically while keeping JSX class names stable.
- **Unmapped slot detection:** Flag any new upstream component or `data-slot` not present in `mapping.json` in the transform report instead of silently dropping classes.
- **Three-tier rule for dynamic expressions in `cn(...)`:**
  1. **CSS attribute selectors:** When the element exposes `data-*` or `aria-*` attributes, move conditional styles into CSS selectors (for example, `.tcn-item[data-inset]`).
  2. **Modifier classes in branches:** For ternary or `&&` expressions without a `data-*` attribute, replace the inline Tailwind string literal with a single `tcn-*` modifier class.
  3. **Manual review report:** Leave complex runtime expressions untouched and emit them in the transform report for review.

## 6. Validation & Verification

- Validate `registry.json` via `pnpm dlx shadcn@latest registry validate`.
- Typecheck all packages and `apps/playground` via `tsc --noEmit`.
- Visually compare upstream Base UI components against Tidycn components side-by-side in `apps/playground`, including utility override tests (for example, `<Button className="bg-blue-600 hover:bg-blue-700">`).
- Document in `README.md` that users should override styles via React props (`variant`, `size`), Tailwind utilities, or CSS variables—not by stacking conflicting `.tcn-*` variant classes.

## 7. Styles Side by Side

A user picks a style by the name they install. Nothing else changes for them.

1. **One class name per component part, in every style.** `mapping.json` holds each `.tcn-*` name once. A style only decides which utilities stand behind the name, so the component code, the props and the class names are the same in Nova, Rhea and Vega. A part that only one style has gets its name like any other.
2. **The default style keeps the plain names.** `upstream.defaultStyle` (`nova`) is published as `button`, from `registry/ui` and `registry/styles`, with its reports (`classes.json`, `CLASSES.md`, `upstream-snapshot.json`, `compare-report.json`) at the repository root. Adding a style must not change one byte of what the default style publishes.
3. **Every other style has its own names and folder.** Style `rhea` is published as `rhea/button`, from `registry/rhea/ui` and `registry/rhea/styles`, with its reports in `registry/rhea`. Its full stylesheet is the item `rhea/tidycn-styles`. Style `vega` follows the same rule: `vega/button`, `registry/vega`, `vega/tidycn-styles`.
4. **A component depends only on components of its own style.** `rhea/dialog` depends on `rhea/button`, never on `button`.
5. **Hooks and lib files are published once.** They do not depend on the style. The transform stops if upstream ships a different hook or lib file in one of the styles.
6. **Every check runs for every style.** The install test creates a project with the style's shadcn preset, and the style comparison compares each style with its own upstream style.
