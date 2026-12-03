# Audit Follow-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every claim on tidycn.com true and checked: all 64 components verified against upstream, known style drift fixed, releases separated from day-to-day pushes, and the site copy corrected.

**Architecture:** A browser comparison harness renders each component from upstream and from Tidycn and diffs computed styles; it becomes the test that drives transformer fixes. Naming, registry and release changes go through the transformer (`mapping.json` → `pnpm run sync:transform`), never by hand-editing generated files. Site copy changes come last, after the facts they state are measured.

**Tech Stack:** pnpm workspace, TypeScript, ts-morph transformer, Vite + React 19 + Tailwind v4 playground, shadcn CLI 4.x GitHub registry, playwright-core driving the installed Chrome, GitHub Actions.

**Spec:** The user's request of 2026-12-02 (below) and the audit report at
`~/Library/Application Support/Claude/side-session-notes/local_2d4fe811-24e3-45ae-acf7-ad5e55d60f71/tidycn-claims-audit/REPORT.md`.

User requirements, in their words (numbering theirs):
1. Make the suggested changes; use the humanizer skill before changing any text on the website.
2. "Pushing to main is releasing" is a concern; fix it.
3. The Nova look and Base UI only are fine; state them as constraints. No Radix.
4. Replace names like `tcn-accordion-trigger-icon-2` with better ones.
6. Keep a task list to fall back on, then fix every issue one by one.
7. Check all 64 components. Go through everything.

## Global Constraints

- Generated files (`registry.json`, `registry/**`, `classes.json`, `CLASSES.md`, `upstream-snapshot.json`, `apps/playground/src/upstream/**`) change only by running the transformer.
- Site text (anything under `apps/playground/src/components/**` that a visitor reads) is written with the humanizer skill and follows `DESIGN.md` (three type sizes, no text under 16px, no uppercase eyebrow labels).
- Every number in site copy must come from a measurement in this plan, not an estimate.
- `brand/`, the logo PNG and the logo zip are the user's uncommitted work: never touch, stage or commit them.
- Node >= 22, pnpm >= 9. No browser download: drive the installed Chrome via `playwright-core` with `channel: "chrome"`.
- Commit or push only as the user has approved (see Decisions).

## Decisions (filled in from the user's answers)

- Release model: `main` = releases only. Day-to-day work and the daily sync go to `dev`. A manual Release workflow runs all checks on `dev`, tags `vX.Y.Z` and fast-forwards `main`. Install commands on the site stay unchanged (latest release); `#vX.Y.Z` pins a version.
- Checkpoint commits: yes. One local commit per finished task on the local `dev` branch. Nothing is pushed until the user says so.
- Licence: MIT, with a credit to shadcn/ui in the README.

## Review Focus

- A user installs a component into a project that already has an upstream file of the same name: the result must be the Tidycn file, and the docs must say how.
- A parent component passes classes to a child Tidycn component (button-group → separator, sidebar → input): the parent's classes must win, whatever order the CSS was installed in.
- A base class that upstream's class merging removes for one variant (button `text-sm` vs `size="sm"`): Tidycn must not leak it.
- Overlays (dialog, menu, select, tooltip, sheet) only render when opened: the comparison must open them.
- Hover, focus and active styles: the comparison must force these states, not only compare at rest.

---

## Task 1: Comparison harness (all demos, all states)

**Files:**
- Create: `apps/playground/compare.html`, `apps/playground/src/compare/main.tsx` (renders one demo side: `?demo=<name>&side=upstream|tidy&theme=light|dark`)
- Create: `scripts/compare/snapshot.js` (runs in the page: serialises every element's tag, `data-slot`, and all computed properties, plus `::before`, `::after`, `::placeholder`)
- Create: `scripts/compare-styles.mjs` (starts the playground, drives Chrome, diffs, writes `compare-report.json`, exits 1 on unexplained differences)
- Modify: `package.json` (script `test:compare`, devDependency `playwright-core`), `apps/playground/vite.config.ts` (second HTML entry)

**Interfaces:**
- Produces: `pnpm run test:compare [-- --demo <name>] [--update-report]`; `compare-report.json` = `{ generatedAt, components: { [name]: { elements, statesChecked, differences: [] } }, totals }`.
- States per demo and theme: rest; `:hover`, `:focus-visible`, `:active` forced through the Chrome DevTools Protocol on every element; each trigger (`[aria-haspopup]`, `[data-slot$="trigger"]`, `[data-compare-click]`) opened in turn.

- [x] Write the compare page and the snapshot function.
- [x] Write the driver; run it on `button` only. Expected: FAIL listing `line-height` on the two `size="sm"` buttons (the drift the audit found). This proves the harness detects real drift.
- [x] Run on all existing demos; save the raw findings to the notes section at the bottom of this file.

## Task 2: Demos for the 22 components that have none

Components: aspect-ratio, attachment, calendar, carousel, chart, code-block, combobox, command, context-menu, direction, drawer, label, menubar, message, message-scroller, navigation-menu, questionnaire, resizable, sidebar, sonner, toast, trace.

**Files:**
- Modify: `apps/playground/src/demos/types.ts` (add `demoPair(name, title, upstream, tidy, render)` so one JSX tree renders both sides)
- Create: `apps/playground/src/demos/{data,navigation,feedback,ai}.tsx` (new demos only; existing files untouched)
- Modify: `apps/playground/src/demos/index.ts` (register)

- [x] Add `demoPair` and one new demo; typecheck.
- [x] Add the remaining demos. Each must be deterministic (no timers, random values or network), show every `cva` variant and size the component has, and mark non-standard triggers with `data-compare-click`.
- [x] `pnpm run typecheck` passes; every name in `mapping.json` has a demo (assert in the compare driver: FAIL if a component has no demo).

## Task 3: Fix style drift in the transformer

**Files:**
- Modify: `packages/transformer/src/transform.ts`, `packages/transformer/src/types.ts`, `packages/transformer/package.json` (add `cn`)
- Create: `packages/transformer/src/merge-guards.ts` (+ `merge-guards.test.ts`, run with `node --test` through `tsx`)

**Interfaces:**
- Produces: `findDroppedTokens(earlier: string[], later: string[]): string[]`: tokens of `earlier` that upstream's `cn()` removes when `later` follows.
- Rule shape gains guarded rules: `.tcn-btn:where(:not(.tcn-btn-xs, .tcn-btn-sm)) { @apply text-sm }`. `:where` keeps specificity equal to the plain class.

- [x] Test: `findDroppedTokens(["text-sm","h-8"], ["text-[0.8rem]"])` → `["text-sm"]`; `(["px-2"], ["pl-4"])` → `[]`.
- [x] Implement; apply to cva base vs variants, variant groups vs later groups, and static vs modifier strings in `cn()` calls.
- [x] Order the combined stylesheet so a component's CSS comes after the CSS of every component it depends on (button-group after separator).
- [x] Any other cause the harness reports: fix in the transformer, or record it under Known Differences with the reason.
- [x] `pnpm run sync:transform`, then `pnpm run test:compare`: zero unexplained differences.

## Task 4: Install check for all 64

**Files:** Modify `scripts/smoke-install.mjs`.

- [x] `--all` installs every `registry:ui` item in one `shadcn add` call.
- [x] Dependencies resolve to the locally built items (rewrite `registryDependencies` in the temp item files to file paths), so the test does not depend on what is published.
- [x] Assert in the installed `index.css` that each dependency's rules come before its dependents' rules.
- [x] `node scripts/smoke-install.mjs --all` passes (install, `.tcn-` in every styled file, typecheck, build).

## Task 5: Replace the numbered class names

Ten names end in a number (`classes.json`): `tcn-accordion-trigger-icon-2`, `tcn-field-label-2`, `tcn-input-group-button-2`, `tcn-input-group-control-2`, `tcn-item-default-2`, `tcn-popover-header-2`, `tcn-sidebar-menu-button-default-2`, `tcn-sidebar-2`, `tcn-sidebar-3`, `tcn-toggle-default-2`.

**Files:** Modify `mapping.json` (names), `packages/transformer/src/generate-mappings.ts` (size option `default` → `-md` like the button; second and later same-slot elements must be named by hand, generator warns instead of numbering), then regenerate.

- [x] Read each element in its upstream file and choose a name that says what it is (final table recorded in the notes section).
- [x] Add a check to the transformer: FAIL if any class name matches `/-\d+(-|$)/` (a number at the end or before a size suffix).
- [x] Regenerate; `test:compare` and typecheck still pass.

## Task 6: `tidycn-styles` item type

- [x] `transform.ts`: type `registry:style` → `registry:item`. Regenerate, `registry:validate`.
- [x] Smoke test installs it into a fresh app with stdin closed (a prompt fails the test) and asserts 400+ `.tcn-` rules.

## Task 7: Releases separate from pushes to main

Fact: the CLI accepts a branch, tag or commit after `#` (`Deepakanandrao/tidycn/button#v0.2.0`). Implementation follows the release model the user picks (Decisions).

- [x] Implement the chosen model; write `RELEASING.md` (how to release, how to roll back).
- [x] CI workflow on pull requests and pushes: typecheck, build, validate, `test:install`, `test:compare`.

## Task 8: Site copy (humanizer skill first)

**Files:** `apps/playground/src/components/HomePage.tsx`, `DocsPage.tsx`, `README.md`.

- [x] Home headline and Docs "Why": replace "50 utilities" / "30 to 60" with measured numbers (largest upstream string 43; rendered button 33–43 → 4; input 35 → 1).
- [x] Home hero sample: show the before and after of one element instead of usage code.
- [x] Docs "Getting started": constraints (Base UI only, Nova preset look, Tailwind v4, React 19); commands with `--overwrite`; the rendered class string including `group/button`; `tidycn-styles` size note; pinning a version.
- [x] New Docs page "Trade-offs": unused variant CSS ships; `.tcn-*` classes are not merged by `cn`; a plain utility in `className` also overrides the component's hover/focus styles for that property; anything Task 3 leaves under Known Differences.
- [x] Demo count and "verified" statement read from `compare-report.json`.
- [x] `pnpm run playground:build` passes; check the pages in the browser at desktop and mobile widths.

## Task 9: Housekeeping

- [x] Licence: add `LICENSE` (MIT) and a credit to shadcn/ui (MIT) in the README.
- [x] Dependabot: two medium alerts on `minimatch` (via `pnpm-lock.yaml`); bump with a pnpm override, `pnpm install`, re-run checks.

## Task 10: Final verification

- [x] `pnpm run typecheck && pnpm run test && pnpm run playground:build && pnpm run registry:validate && node scripts/smoke-install.mjs --all && pnpm run test:compare` (results in the notes under Task 10)
- [ ] Trigger the sync workflow once by hand after the changes are on GitHub; confirm it opens a clean PR or reports no change. Not done: nothing is pushed yet.
- [x] Update this file: every box ticked or annotated with why not.

---

## Notes (findings, decisions, rename table)

### Task 1: harness baseline (42 demos that existed, light + dark)

361 elements, 608 state snapshots. 39 of 42 demos identical to upstream. Real drift in three:

| Demo | Element | Property | Upstream | Tidycn | Cause |
| --- | --- | --- | --- | --- | --- |
| button | `size="sm"` button | line-height | 19.2px | 18.29px | base `text-sm` is dropped by upstream's `cn()` when `text-[0.8rem]` follows; Tidycn kept it |
| collapsible | trigger (a `size="sm"` button) | line-height | same | same | same cause |
| field | `label[data-slot=field-label]` | line-height | 19.25px | 14px | `label.css` came after `field.css` in the bundle, so Label's `leading-none` beat Field's `leading-snug` |

### Task 2: the 22 new demos, and what they found

Four subagents wrote the demos in `apps/playground/src/demos/more-*.tsx`: forms (label, aspect-ratio, direction, calendar, combobox, command), overlays (context-menu, drawer, menubar, navigation-menu, sonner, toast), layout (carousel, resizable, chart, sidebar, code-block) and messaging (attachment, message, message-scroller, questionnaire, trace). Every component in `mapping.json` now has a demo, and the comparison fails if one is missing.

Differences the new demos exposed, all real, none visible in the 42 demos that existed:

| Demo | What differed | Cause | Fix |
| --- | --- | --- | --- |
| calendar | a selected day keeps its colour on hover in dark mode; upstream shows the ghost button's hover colour | Calendar's day classes stayed in the markup as utilities, on a Tidycn `Button`. Utilities outrank `@layer components`, so they beat the button's hover rule. Upstream has both in one layer and the hover rule weighs more | class strings passed to another Tidycn component become classes (`.tcn-calendar-day-button`) |
| command | an invalid or disabled command input shows no destructive border and no disabled background | the same, with `border-input/30 bg-input/30` passed to `InputGroup` | `.tcn-command-input-group` |
| navigation-menu | a link styled with `navigationMenuTriggerStyle()` (the usage in shadcn's docs) is `flex` with `p-2` instead of `inline-flex` with `px-2.5 py-1.5` | the helper's rule was written before the link's rule, so the link won | `"emitAfterSlots": true` on the helper in `mapping.json` |
| attachment | a `Spinner` in a small attachment is 14px instead of 16px. The same happens in a small `Button` | upstream sizes icons with `svg:not([class*='size-'])`. With `size-4` moved into `.tcn-spinner` the selector no longer skips the spinner | marker class `tcn-size-set` on icons that lose a size utility (`class-probes.ts`) |
| toast | line height of the `size="sm"` action button | the `text-sm` leak of Task 3 | merge guard |
| field | the label is 97px wide instead of the full 680px | `*:w-full` on the field and `w-fit` on the label weigh the same. As utilities Tailwind writes `*:` ones later, so the field wins. Hidden at the baseline behind the label's line-height difference, because sizes were reported as a consequence | child rule `.tcn-field-orientation-vertical > :not(_)` |
| sidebar | the separator is 16px narrower (239px instead of 255px) | shadcn's `data-horizontal:` variant is written with `:where()`, so `data-horizontal:w-full` weighs the same as the `w-auto` the sidebar passes, and upstream it wins by position. In Tidycn the sidebar's rule comes later and wins | not fixed: needs an analysis of every pair of classes that meet on one element across components. Recorded in `scripts/compare/known-differences.json` |

The last two are the same kind of tie. When two utilities weigh the same, upstream's winner is decided by the order Tailwind writes utilities in (plain first, then variants). Tidycn's is decided by the order of the rules. `*:` utilities are handled; `:where()` variants and breakpoints are not.

A second sidebar difference appeared only against the output generated before Task 3: the show-on-hover menu action next to an active menu button was `oklch(0.205 0 0)` instead of `oklch(0.145 0 0)` in light mode, because the modifier's rule was written before the base rule of its slot. Task 3's rule order (static slot class before its modifiers) removed it.

Coverage. The first run over all 64 demos put 374 of the 441 classes on an element. The other 67 were mostly sizes, variants and optional parts that the 42 older demos left out, among them the toggle sizes and the responsive Field, which both have their own rules. `apps/playground/src/demos/more-variants.tsx` adds them to 19 demos, and all 19 match upstream. The last two classes belong to the sheet the sidebar becomes below 768px, so the comparison now runs the sidebar demo a second time in a 640px window (`NARROW_DEMOS` in `scripts/compare-styles.mjs`).

The narrow pass found one more difference, recorded as known: the screen-reader-only header of the mobile sidebar has 16px padding upstream and 0 in Tidycn. `p-4` comes from the sheet header and `sr-only` from the sidebar. Upstream, Tailwind writes `p-4` after `sr-only`; in Tidycn the sidebar's rule is the later one. The header is clipped to one pixel in both.

Both known differences have the same cause as the separator: two utilities of equal weight meet on one element, one from the receiving component and one passed in by another component. A fix would compare every such pair the way Tailwind orders them and write a rule with both classes in its selector (`.tcn-sheet-header.tcn-sidebar-sheet-header { @apply p-4; }`) where the receiver wins upstream. Not built.

Some of the 22 new demos were kept small for the old 30-second browser limit (combobox three triggers, calendar two calendars, questionnaire one trigger). The harness no longer has that limit, so they can grow.

What the demos do not reach is listed per class in `compare-report.json` (`classesNotRendered`) and summed on the site.

Harness problems found on the way, all fixed in `scripts/compare-styles.mjs`:
- Headless Chrome 158 on this Mac exits 30.8 seconds after launch, busy or idle. The old comment blamed the number of forced-state passes. The harness now replaces the browser every 12 seconds and loads the page again for every trigger.
- `settle()` waited four seconds on every scroll-driven animation (`scroll-fade-*`), which never finishes by waiting.
- Base UI toggles an invisible character in live regions; the text check ignores it.
- A file saved under `apps/playground` while a comparison runs reloads the page and produces false failures. Do not edit while it runs.

### Task 3: what upstream's class merging drops (static analysis of all 64)

- 61 places where a later class string replaces utilities of an earlier one: 38 inside `cva()` (base vs variant option), the rest where one component restyles another (menubar → dropdown-menu, input-group → input/textarea, field → label, calendar/carousel → button, ...).
- In 59 of them the replacement sets every declaration the dropped utility set, so "later rule wins" gives the upstream result, provided the rules are in class order and a component's CSS comes after its dependencies' CSS.
- Two leak: `text-sm` on `.tcn-btn` (dropped by sizes `xs` and `sm`) and on `.tcn-toggle` (dropped by size `sm`). `text-sm` sets a line height, `text-[0.8rem]` does not.
- No drops between two variant groups, none between a static string and a modifier in the same `cn()` call, and no conflicts in the five `cn(variants(), "static")` calls (navigation-menu-trigger, four questionnaire buttons).

Fix in `packages/transformer`:
- `merge-guards.ts`: `findDroppedTokens`, `findLeakedDeclarations`, `guardedRuleBlocks`, `orderByDependencies` (unit tests in `merge-guards.test.ts`, `pnpm run test`).
- `tailwind-props.ts`: asks Tailwind which declarations a utility produces (compiles `@apply` probes against the playground theme).
- `transform.ts`: a leaking utility moves into a guard rule, `.tcn-btn:where(:not(.tcn-btn-xs, .tcn-btn-sm)) { @apply text-sm; }`. Rules are recorded in the order their classes sit in the `cn()` call (static slot class before its modifiers). `tidycn.css` and the `tidycn-styles` item list components after their dependencies. A new warning kind `merge-order` flags cases the transformer cannot reproduce.
- Not covered by the transformer: one component restyling another with a leaking utility (none exist today). The style comparison is the check for that.

### Task 4: install test for all 64 found two bugs

- `sidebar.tsx` imported its hook as `../hooks/use-mobile`. That path only works inside this repo; in a user's project `components/ui` and `hooks` are not siblings, so the build failed. Registry files now import `@/hooks/...` and `@/lib/...`, which the CLI rewrites to the project's aliases. The playground maps the two aliases to `registry/hooks` and `registry/lib`.
- `scroll-area.tsx` has an unused `React` import, which fails a build with `noUnusedLocals`. Upstream ships the same file and fails the same way (checked with plain `shadcn add scroll-area`), so Tidycn keeps it and the install test turns the unused-import checks off.

Also confirmed with the CLI (4.23.1): a dependency's CSS is written before its dependent's; installing a dependency again updates its rules in place; `#ref` works inside `registryDependencies` and is resolved with `git ls-remote` (branch, tag or full commit SHA); absolute local paths work as dependencies; selectors with `:where(:not(...))` are written intact.

### Task 5: rename table

| Old | New | What it is |
| --- | --- | --- |
| `.tcn-accordion-trigger-icon-2` | `.tcn-accordion-trigger-icon-expanded` | the chevron shown while the item is open |
| `.tcn-field-label-2` | `.tcn-field-title` | `FieldTitle` (shares `data-slot="field-label"` with `FieldLabel`) |
| `.tcn-input-group-button-2` | `.tcn-input-group-button` | base class of `InputGroupButton` |
| `.tcn-input-group-button-2-xs`, `-2-icon-xs`, `-2-icon-sm` | `.tcn-input-group-button-xs`, `-icon-xs`, `-icon-sm` | its sizes |
| `.tcn-input-group-button` (combobox) | `.tcn-combobox-trigger-button` | the trigger button Combobox puts in its input group |
| `.tcn-input-group-control-2` | `.tcn-input-group-textarea` | `InputGroupTextarea` |
| `.tcn-item-default-2` | `.tcn-item-md` | `size="default"` |
| `.tcn-sidebar-menu-button-default-2` | `.tcn-sidebar-menu-button-md` | `size="default"` |
| `.tcn-toggle-default-2` | `.tcn-toggle-md` | `size="default"` |
| `.tcn-attachment-default` | `.tcn-attachment-md` | `size="default"` (renamed for consistency, it had no number) |
| `.tcn-popover-header-2` (alias `.tcn-popover-title`) | `.tcn-popover-title` | `PopoverTitle` |
| `.tcn-sidebar-2` | `.tcn-sidebar-mobile` | the sheet the sidebar becomes on small screens |
| `.tcn-sidebar-3` | `.tcn-sidebar-desktop` | the desktop wrapper |

Rule from now on: `size="default"` is named `-md`. The mapping generator reports any name that gets a number and exits 1; the transformer refuses to run with one in `mapping.json`. Aliases went from 50 to 49 (`.tcn-popover-title` is now the class itself).

### Task 7: release model as built

- `dev` = work and sync pull requests, `main` = releases, tags `vX.Y.Z`. Details in `RELEASING.md`.
- Dependencies inside `registry.json` are pinned to the release tag (`Deepakanandrao/tidycn/button#v0.2.0`), written from the `version` in `package.json`. A release bumps the version and moves the pins (`scripts/release.mjs`), so an old tag installs its own dependencies.
- `upstream-cache/` is not in git, so CI cannot re-run the transformer without fetching upstream. The release script therefore edits the pins in `registry.json` directly and CI does not check that generated files are fresh. The daily sync regenerates everything.
- GitHub's default workflow token cannot push commits that change `.github/workflows`. A release that does needs `RELEASE_TOKEN` or a manual push. Documented in `RELEASING.md`.
- The Release workflow can only be started from the Actions page once it is on `main`, so the first release (the one that brings these changes) is pushed by hand.

### Task 8: numbers quoted in the site copy (measured 2026-12-02, new stylesheet)

| Claim | Measurement |
| --- | --- |
| `<Button variant="destructive" size="sm">` renders 41 classes upstream, 4 with Tidycn | computed on the site from the two real `buttonVariants` (`apps/playground/src/data/button-sample.ts`) |
| "more than 30 classes, some buttons 43" | rendered class counts after `cn()`: button 33 to 43, toggle 32 to 34, badge 31 to 33, input 35 |
| four components: CSS 32.5 kB to 36.6 kB, gzip 6.7 kB to 6.4 kB | Vite build of the same `App.tsx` with upstream vs Tidycn button, card, dialog, input: 32.54 → 36.55 kB, gzip 6.74 → 6.36 kB (final stylesheet) |
| `tidycn-styles`: CSS 22 kB to 321 kB, gzip 5 kB to 34 kB | fresh Nova app before and after `add tidycn-styles`: 22.20 → 320.86 kB, gzip 4.82 → 34.25 kB (final stylesheet, 441 classes) |

### Task 9: housekeeping as done

- `LICENSE` is MIT with two copyright lines, the repository owner's GitHub name and shadcn. Put the legal name in the first line if it should differ.
- `minimatch` 9.0.9 came in through `@ts-morph/common@0.26.1`. Both alerts cover versions up to 11.0.7 and the 9.x line has no fixed release, so `package.json` has a pnpm override to `^11.0.8` (installed: 11.0.10). The transformer writes byte-identical output with it.

### Task 10: final verification (2026-12-03, local `dev`, nothing pushed)

| Check | Result |
| --- | --- |
| `pnpm run typecheck` | pass |
| `pnpm run test` | 24 of 24 |
| `pnpm run playground:build` | pass |
| `pnpm run registry:validate` | valid, 67 items |
| `node scripts/smoke-install.mjs --all` | pass: 64 components installed in one call (64 UI files, all Tidycn), then `tidycn-styles`; typecheck and build of the fresh app pass |
| `pnpm run test:compare -- --write-report` | 64 of 64 demos identical to upstream, 2,211 elements, 1,172 state snapshots, 441 of 441 classes on an element, two known differences (both in sidebar) |

Site pages checked in Chrome at 1280px and 375px, light and dark: no horizontal overflow, no text under 16px, no dashes in the copy.

Local commits on `dev`, oldest first: plan, comparison harness (two commits), the 22 demos, transformer fixes, class renames, install test, release model, wider demos and the narrow pass, licence and `minimatch`, site copy. Local tag `v0.1.0` sits on `862746b`, the commit that is live on `main`.

Left for the owner:
- Push. The first release is by hand because the Release workflow can only be started once it is on `main`: `node scripts/release.mjs 0.2.0`, then `git push --atomic origin v0.1.0 v0.2.0 dev dev:main`. The renames make it a minor release.
- Start the sync workflow once by hand afterwards and check the pull request it opens.
- Decide whether to build the fix for the two known sidebar differences (Task 2 notes).
