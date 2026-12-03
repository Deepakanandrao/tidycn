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

- [ ] Write the compare page and the snapshot function.
- [ ] Write the driver; run it on `button` only. Expected: FAIL listing `line-height` on the two `size="sm"` buttons (the drift the audit found). This proves the harness detects real drift.
- [ ] Run on all existing demos; save the raw findings to the notes section at the bottom of this file.

## Task 2: Demos for the 22 components that have none

Components: aspect-ratio, attachment, calendar, carousel, chart, code-block, combobox, command, context-menu, direction, drawer, label, menubar, message, message-scroller, navigation-menu, questionnaire, resizable, sidebar, sonner, toast, trace.

**Files:**
- Modify: `apps/playground/src/demos/types.ts` (add `demoPair(name, title, upstream, tidy, render)` so one JSX tree renders both sides)
- Create: `apps/playground/src/demos/{data,navigation,feedback,ai}.tsx` (new demos only; existing files untouched)
- Modify: `apps/playground/src/demos/index.ts` (register)

- [ ] Add `demoPair` and one new demo; typecheck.
- [ ] Add the remaining demos. Each must be deterministic (no timers, random values or network), show every `cva` variant and size the component has, and mark non-standard triggers with `data-compare-click`.
- [ ] `pnpm run typecheck` passes; every name in `mapping.json` has a demo (assert in the compare driver: FAIL if a component has no demo).

## Task 3: Fix style drift in the transformer

**Files:**
- Modify: `packages/transformer/src/transform.ts`, `packages/transformer/src/types.ts`, `packages/transformer/package.json` (add `cn`)
- Create: `packages/transformer/src/merge-guards.ts` (+ `merge-guards.test.ts`, run with `node --test` through `tsx`)

**Interfaces:**
- Produces: `findDroppedTokens(earlier: string[], later: string[]): string[]`: tokens of `earlier` that upstream's `cn()` removes when `later` follows.
- Rule shape gains guarded rules: `.tcn-btn:where(:not(.tcn-btn-xs, .tcn-btn-sm)) { @apply text-sm }`. `:where` keeps specificity equal to the plain class.

- [ ] Test: `findDroppedTokens(["text-sm","h-8"], ["text-[0.8rem]"])` → `["text-sm"]`; `(["px-2"], ["pl-4"])` → `[]`.
- [ ] Implement; apply to cva base vs variants, variant groups vs later groups, and static vs modifier strings in `cn()` calls.
- [ ] Order the combined stylesheet so a component's CSS comes after the CSS of every component it depends on (button-group after separator).
- [ ] Any other cause the harness reports: fix in the transformer, or record it under Known Differences with the reason.
- [ ] `pnpm run sync:transform`, then `pnpm run test:compare`: zero unexplained differences.

## Task 4: Install check for all 64

**Files:** Modify `scripts/smoke-install.mjs`.

- [ ] `--all` installs every `registry:ui` item in one `shadcn add` call.
- [ ] Dependencies resolve to the locally built items (rewrite `registryDependencies` in the temp item files to file paths), so the test does not depend on what is published.
- [ ] Assert in the installed `index.css` that each dependency's rules come before its dependents' rules.
- [ ] `node scripts/smoke-install.mjs --all` passes (install, `.tcn-` in every styled file, typecheck, build).

## Task 5: Replace the numbered class names

Ten names end in a number (`classes.json`): `tcn-accordion-trigger-icon-2`, `tcn-field-label-2`, `tcn-input-group-button-2`, `tcn-input-group-control-2`, `tcn-item-default-2`, `tcn-popover-header-2`, `tcn-sidebar-menu-button-default-2`, `tcn-sidebar-2`, `tcn-sidebar-3`, `tcn-toggle-default-2`.

**Files:** Modify `mapping.json` (names), `packages/transformer/src/generate-mappings.ts` (size option `default` → `-md` like the button; second and later same-slot elements must be named by hand, generator warns instead of numbering), then regenerate.

- [ ] Read each element in its upstream file and choose a name that says what it is (final table recorded in the notes section).
- [ ] Add a check to the transformer: FAIL if any class name matches `/-\d+$/`.
- [ ] Regenerate; `test:compare` and typecheck still pass.

## Task 6: `tidycn-styles` item type

- [ ] `transform.ts`: type `registry:style` → `registry:item`. Regenerate, `registry:validate`.
- [ ] Smoke test installs it into a fresh app with stdin closed (a prompt fails the test) and asserts 400+ `.tcn-` rules.

## Task 7: Releases separate from pushes to main

Fact: the CLI accepts a branch, tag or commit after `#` (`Deepakanandrao/tidycn/button#v0.2.0`). Implementation follows the release model the user picks (Decisions).

- [ ] Implement the chosen model; write `RELEASING.md` (how to release, how to roll back).
- [ ] CI workflow on pull requests and pushes: typecheck, build, validate, `test:install`, `test:compare`.

## Task 8: Site copy (humanizer skill first)

**Files:** `apps/playground/src/components/HomePage.tsx`, `DocsPage.tsx`, `README.md`.

- [ ] Home headline and Docs "Why": replace "50 utilities" / "30 to 60" with measured numbers (largest upstream string 43; rendered button 33–43 → 4; input 35 → 1).
- [ ] Home hero sample: show the before and after of one element instead of usage code.
- [ ] Docs "Getting started": constraints (Base UI only, Nova preset look, Tailwind v4, React 19); commands with `--overwrite`; the rendered class string including `group/button`; `tidycn-styles` size note; pinning a version.
- [ ] New Docs page "Trade-offs": unused variant CSS ships; `.tcn-*` classes are not merged by `cn`; a plain utility in `className` also overrides the component's hover/focus styles for that property; anything Task 3 leaves under Known Differences.
- [ ] Demo count and "verified" statement read from `compare-report.json`.
- [ ] `pnpm run playground:build` passes; check the pages in the browser at desktop and mobile widths.

## Task 9: Housekeeping

- [ ] Licence: add `LICENSE` (MIT) and a credit to shadcn/ui (MIT) in the README.
- [ ] Dependabot: two medium alerts on `minimatch` (via `pnpm-lock.yaml`); bump with a pnpm override, `pnpm install`, re-run checks.

## Task 10: Final verification

- [ ] `pnpm run typecheck && pnpm run playground:build && pnpm run registry:validate && node scripts/smoke-install.mjs --all && pnpm run test:compare`
- [ ] Trigger the sync workflow once by hand after the changes are on GitHub; confirm it opens a clean PR or reports no change.
- [ ] Update this file: every box ticked or annotated with why not.

---

## Notes (findings, decisions, rename table)

_Filled in during execution._
