#!/usr/bin/env node
// Style comparison: renders every playground demo from upstream shadcn/ui and
// from Tidycn, and diffs the computed styles of every element.
//
//   node scripts/compare-styles.mjs [--style rhea] [--demo a,b] [--themes light,dark]
//                                   [--allow-missing] [--write-report] [--verbose]
//
// One style per run: the default style of mapping.json, or the one named with
// --style. Each style is compared with its own upstream style.
//
// For each demo and theme it compares these states on both sides:
//   rest; :hover, :focus(-visible/-within) and :active forced on every element;
//   aria-invalid and disabled set on every element; and each trigger opened in
//   turn (click, hover for tooltips and hover cards, right-click for context
//   menus), again at rest and with hover and focus forced.
//
// The window is 1280px wide. A demo in NARROW_DEMOS is compared a second time
// at 640px, for components that render something else on a small screen.
//
// Exits 1 if any difference is not listed in scripts/compare/known-differences.json,
// or if a component in mapping.json has no demo (unless --allow-missing).
//
// It also reports which .tcn-* classes of the style's classes.json appear in a
// demo. A class no demo renders has not been compared with anything.
//
// Uses the installed Google Chrome through playwright-core; nothing is downloaded.
//
// Environment: COMPARE_PORT (4610), COMPARE_WORKERS (4), COMPARE_BROWSER_MAX_AGE
// in ms (12000), COMPARE_DUMP=<file> writes every result as JSON.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { readMapping, resolveStyle, styleArgument } from "./lib/styles.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.COMPARE_PORT ?? 4610);
const BASE_URL = `http://localhost:${PORT}`;
const WORKERS = Number(process.env.COMPARE_WORKERS ?? 4);
// A headless Chrome can exit on its own while a long demo is still running
// (Chrome 158 on macOS does, 30 seconds after launch, busy or idle). No browser
// is used for longer than this before a step; a new one takes its place.
const BROWSER_MAX_AGE_MS = Number(process.env.COMPARE_BROWSER_MAX_AGE ?? 12_000);
const SNAPSHOT_SOURCE = readFileSync(path.join(REPO_ROOT, "scripts/compare/snapshot.js"), "utf8");
const KNOWN = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts/compare/known-differences.json"), "utf8"));

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const onlyDemos = option("--demo")?.split(",");
const MAPPING = readMapping(REPO_ROOT);
const STYLE = resolveStyle(MAPPING, styleArgument(args));
const themes = option("--themes")?.split(",") ?? ["light", "dark"];

const DESKTOP_VIEWPORT = { width: 1280, height: 900 };
const NARROW_VIEWPORT = { width: 640, height: 900 };
// Sidebar becomes a sheet below 768px. It decides that in JavaScript
// (useIsMobile), so no forced state reaches it at the desktop width.
const NARROW_DEMOS = new Set(["sidebar"]);

const FORCED_STATES = [
  ["hover", ["hover"]],
  ["focus", ["focus", "focus-visible", "focus-within"]],
  ["active", ["active"]],
];
const TRIGGER_SELECTOR = ["[aria-haspopup]", '[data-slot$="-trigger"]', "[data-compare-click]"]
  .map((selector) => `#stage ${selector}`)
  .join(", ");
// Sizes and positions follow from other properties. A difference in one of these
// is reported as a consequence when the same snapshot also has a direct difference.
const DERIVED_PROPERTIES = new Set([
  "width", "height", "inline-size", "block-size", "top", "right", "bottom", "left",
  "inset-block-start", "inset-block-end", "inset-inline-start", "inset-inline-end",
  "transform-origin", "perspective-origin",
]);

// Base UI measures an open popup in JavaScript and writes the result to these
// variables. The numbers depend on the frame it measured in, so two renders of
// the same popup can differ by a fraction of a pixel on a busy machine.
const MEASURED_VARIABLES = new Set([
  "--available-width", "--available-height", "--anchor-width", "--anchor-height",
]);
const MEASURED_TOLERANCE_PX = 1;

function sameValue(property, upstream, tidy) {
  if (upstream === tidy) return true;
  if (!MEASURED_VARIABLES.has(property)) return false;
  const a = Number.parseFloat(upstream);
  const b = Number.parseFloat(tidy);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < MEASURED_TOLERANCE_PX;
}

async function startServer() {
  // TIDYCN_STYLE makes the playground serve this style on both sides (vite.config.ts).
  const child = spawn("pnpm", ["--filter", "@tidycn/playground", "exec", "vite", "--port", String(PORT), "--strictPort"], {
    cwd: REPO_ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, TIDYCN_STYLE: STYLE.name },
  });
  let log = "";
  child.stdout.on("data", (chunk) => (log += chunk));
  child.stderr.on("data", (chunk) => (log += chunk));
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Playground server exited early:\n${log}`);
    try {
      const response = await fetch(`${BASE_URL}/compare.html`);
      if (response.ok) return child;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  child.kill();
  throw new Error(`Playground server did not start within 60s:\n${log}`);
}

// A popup can start its opening transition a few frames after the click that
// opens it. Right after a page load or an input, the page has to stay still for
// this long before a snapshot is taken.
const QUIET_AFTER_INPUT_MS = 200;

/**
 * Waits for transitions and finite animations to end; freezes infinite ones at
 * their start. With quietMs, nothing may start moving for that long either.
 */
async function settle(page, quietMs = 0) {
  await page.evaluate(async (quietMs) => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const deadline = Date.now() + 4000;
    let stayedQuiet = quietMs === 0;
    while (Date.now() < deadline) {
      const running = [];
      for (const animation of document.getAnimations()) {
        // A scroll-driven animation follows the scroll position, not the clock.
        // It never finishes by waiting, and its state is the same on both sides.
        if (animation.timeline && !(animation.timeline instanceof DocumentTimeline)) continue;
        const timing = animation.effect?.getComputedTiming();
        if (timing && timing.iterations === Infinity) {
          animation.pause();
          animation.currentTime = 0;
        } else if (animation.playState === "running" || animation.playState === "pending") {
          running.push(animation);
        }
      }
      if (running.length === 0) {
        if (stayedQuiet) break;
        stayedQuiet = true;
        await new Promise((resolve) => setTimeout(resolve, quietMs));
        continue;
      }
      stayedQuiet = quietMs === 0;
      await Promise.race([
        Promise.all(running.map((animation) => animation.finished.catch(() => {}))),
        new Promise((resolve) => setTimeout(resolve, 250)),
      ]);
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, quietMs);
}

async function forceAll(cdp, pseudoClasses) {
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "body *" });
  await Promise.all(
    nodeIds.map((nodeId) => cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: pseudoClasses }))
  );
}

async function snapshotWithForcedStates(page, cdp, states, prefix) {
  await settle(page, QUIET_AFTER_INPUT_MS);
  states[prefix] = await page.evaluate(SNAPSHOT_SOURCE);
  for (const [name, pseudoClasses] of FORCED_STATES) {
    await forceAll(cdp, pseudoClasses);
    await settle(page);
    states[`${prefix}+${name}`] = await page.evaluate(SNAPSHOT_SOURCE);
    await forceAll(cdp, []);
  }
  await settle(page);
}

async function setSyntheticAttributes(page, kind) {
  await page.evaluate((which) => {
    for (const element of document.querySelectorAll("#stage *")) {
      if (which === "invalid") {
        element.setAttribute("aria-invalid", "true");
        element.setAttribute("data-invalid", "");
      } else {
        element.setAttribute("aria-disabled", "true");
        element.setAttribute("data-disabled", "");
        if ("disabled" in element) element.disabled = true;
      }
    }
  }, kind);
}

/** One Chrome with one page. `renew()` swaps it for a new one once it is old. */
class Session {
  viewport = DESKTOP_VIEWPORT;

  async open() {
    this.browser = await chromium.launch({ channel: "chrome", headless: true });
    this.startedAt = Date.now();
    const context = await this.browser.newContext({ viewport: this.viewport, deviceScaleFactor: 1 });
    this.page = await context.newPage();
    this.cdp = await context.newCDPSession(this.page);
    await this.cdp.send("DOM.enable");
    await this.cdp.send("CSS.enable");
    return this;
  }

  /** Returns true when the page is a new, empty one and has to be loaded again. */
  async renew() {
    if (this.browser && Date.now() - this.startedAt < BROWSER_MAX_AGE_MS) return false;
    await this.close();
    await this.open();
    return true;
  }

  async close() {
    await this.browser?.close().catch(() => {});
    this.browser = undefined;
  }
}

async function collectSide(session, demo, side, theme) {
  const url = `${BASE_URL}/compare.html?demo=${demo}&side=${side}&theme=${theme}`;
  const states = {};
  const load = async () => {
    await session.renew();
    await session.page.goto(url);
    await session.page.waitForFunction(() => window.__TIDYCN_READY__ === true);
    await session.page.mouse.move(0, 0);
  };

  await load();
  await snapshotWithForcedStates(session.page, session.cdp, states, "rest");

  for (const kind of ["invalid", "disabled"]) {
    await load();
    await setSyntheticAttributes(session.page, kind);
    await settle(session.page, QUIET_AFTER_INPUT_MS);
    states[kind] = await session.page.evaluate(SNAPSHOT_SOURCE);
  }

  await load();
  const triggerCount = await session.page.locator(TRIGGER_SELECTOR).count();
  for (let index = 0; index < triggerCount; index++) {
    // Every trigger gets a freshly loaded page. Nothing an earlier trigger left
    // behind (a toast, a later step of a form) reaches this one, and the browser
    // can be replaced at this point without changing what is compared.
    if (index > 0) await load();
    // A trigger that is hidden or disabled cannot be opened on either side and
    // is recorded as empty. One that could be opened but did not respond in
    // time, as happens on a busy CI runner, gets a fresh page and more time, so
    // a slow click on one side is not reported as a popup that is missing.
    let opened = false;
    for (const timeout of [2000, 10_000]) {
      const trigger = session.page.locator(TRIGGER_SELECTOR).nth(index);
      const slot = (await trigger.getAttribute("data-slot").catch(() => "")) ?? "";
      try {
        if (/^(tooltip|hover-card)-trigger$/.test(slot)) {
          await trigger.hover({ timeout });
          await session.page.waitForTimeout(900);
        } else if (slot === "context-menu-trigger") {
          await trigger.click({ button: "right", timeout });
        } else {
          await trigger.click({ timeout });
        }
        opened = true;
        break;
      } catch {
        const usable =
          (await trigger.isVisible().catch(() => false)) &&
          (await trigger.isEnabled().catch(() => false));
        if (!usable) break;
        await load();
      }
    }
    if (!opened) {
      if (flag("--verbose")) console.log(`       ${demo} ${side} ${theme}: trigger ${index} did not open`);
      states[`open:${index}`] = [];
      continue;
    }
    await snapshotWithForcedStates(session.page, session.cdp, states, `open:${index}`);
  }
  return states;
}

function describe(record) {
  const name = record.slot ? `${record.tag}[data-slot=${record.slot}]` : record.tag;
  return record.text ? `${name} "${record.text}"` : name;
}

function diffSnapshots(upstream, tidy) {
  if (upstream.length !== tidy.length) {
    return { structural: `element count differs: upstream ${upstream.length}, tidy ${tidy.length}`, differences: [] };
  }
  const differences = [];
  for (let index = 0; index < upstream.length; index++) {
    const a = upstream[index];
    const b = tidy[index];
    if (a.tag !== b.tag || a.slot !== b.slot) {
      return { structural: `element ${index} differs: upstream ${describe(a)}, tidy ${describe(b)}`, differences };
    }
    if (a.text !== b.text) {
      // The two sides of a demo must render the same content, or sizes differ for no real reason.
      return { structural: `demo text differs at ${describe(a)}: tidy side says "${b.text}"`, differences };
    }
    for (const pseudo of new Set([...Object.keys(a.styles), ...Object.keys(b.styles)])) {
      const left = a.styles[pseudo];
      const right = b.styles[pseudo];
      if (!left || !right) {
        differences.push({ index, element: describe(a), slot: a.slot, pseudo, property: "(pseudo-element)", upstream: left ? "rendered" : "none", tidy: right ? "rendered" : "none" });
        continue;
      }
      for (const property of Object.keys(left)) {
        if (!sameValue(property, left[property], right[property])) {
          differences.push({ index, element: describe(a), slot: a.slot, pseudo, property, upstream: left[property], tidy: right[property] });
        }
      }
    }
  }
  return { structural: null, differences };
}

function isKnown(component, difference) {
  return KNOWN.find(
    (entry) =>
      entry.component === component &&
      (entry.slot === undefined || entry.slot === difference.slot) &&
      (entry.property === undefined || entry.property === difference.property)
  );
}

// Each demo has its own browsers, so one demo's crash does not fail the rest.
async function compareDemo(demo) {
  const session = new Session();
  const result = { elements: 0, statesChecked: 0, structural: [], differences: [], known: [], classes: [] };
  const classes = new Set();
  // key -> grouped difference
  const grouped = new Map();
  const passes = [{ label: "", viewport: DESKTOP_VIEWPORT }];
  if (NARROW_DEMOS.has(demo)) passes.push({ label: "narrow/", viewport: NARROW_VIEWPORT });
  try {
    for (const pass of passes) {
      // The next page load opens a browser with this pass's window size.
      await session.close();
      session.viewport = pass.viewport;
      for (const theme of themes) {
        const upstream = await collectSide(session, demo, "upstream", theme);
        const tidy = await collectSide(session, demo, "tidy", theme);
        for (const state of new Set([...Object.keys(upstream), ...Object.keys(tidy)])) {
          const left = upstream[state] ?? [];
          const right = tidy[state] ?? [];
          const where = `${pass.label}${theme}/${state}`;
          result.statesChecked++;
          if (state === "rest" && theme === themes[0] && pass.label === "") result.elements = left.length;
          for (const record of right) for (const name of record.classes) classes.add(name);
          const { structural, differences } = diffSnapshots(left, right);
          if (structural) result.structural.push(`${where}: ${structural}`);
          const hasDirect = differences.some((d) => !DERIVED_PROPERTIES.has(d.property));
          for (const difference of differences) {
            const derived = hasDirect && DERIVED_PROPERTIES.has(difference.property);
            // The same element can sit at another index in the narrow pass.
            const key = [pass.label, difference.index, difference.pseudo, difference.property, difference.upstream, difference.tidy].join("|");
            const entry = grouped.get(key) ?? { ...difference, derived, where: [] };
            entry.derived = entry.derived && derived;
            entry.where.push(where);
            grouped.set(key, entry);
          }
        }
      }
    }
  } finally {
    await session.close();
  }
  result.classes = [...classes].sort();

  for (const entry of grouped.values()) {
    const known = isKnown(demo, entry);
    if (known) result.known.push({ ...entry, reason: known.reason });
    else result.differences.push(entry);
  }
  return result;
}

function printResult(demo, result) {
  const direct = result.differences.filter((d) => !d.derived);
  const derived = result.differences.length - direct.length;
  const failed = result.differences.length > 0 || result.structural.length > 0;
  const status = failed ? "FAIL" : "ok  ";
  const notes = [
    `${result.elements} elements`,
    `${result.statesChecked} states`,
    failed ? `${direct.length} differences` + (derived ? ` (+${derived} sizes/positions that follow from them)` : "") : null,
    result.known.length ? `${result.known.length} known` : null,
  ].filter(Boolean);
  console.log(`${status} ${demo.padEnd(18)} ${notes.join(", ")}`);
  for (const line of result.structural.slice(0, 4)) console.log(`       structure: ${line}`);
  const shown = flag("--verbose") ? direct : direct.slice(0, 12);
  for (const d of shown) {
    const where = d.where.length > 4 ? `${d.where.slice(0, 4).join(", ")} +${d.where.length - 4} more` : d.where.join(", ");
    console.log(`       ${d.element}${d.pseudo} ${d.property}: ${d.upstream}  →  ${d.tidy}   [${where}]`);
  }
  if (direct.length > shown.length) console.log(`       … ${direct.length - shown.length} more (use --verbose)`);
}

async function main() {
  const mapping = MAPPING;
  const components = Object.keys(mapping.components).sort();
  console.log(`Comparing the ${STYLE.name} style with upstream ${STYLE.upstream}.\n`);

  const server = await startServer();
  const results = {};
  let missing = [];
  try {
    const probe = await new Session().open();
    await probe.page.goto(`${BASE_URL}/compare.html?demo=button&side=tidy&theme=light`);
    await probe.page.waitForFunction(() => window.__TIDYCN_READY__ === true);
    const available = await probe.page.evaluate(() => window.__TIDYCN_DEMOS__);
    const served = await probe.page.evaluate(() => window.__TIDYCN_STYLE_SERVED__);
    await probe.close();

    // A server that serves another style (one left running on this port, or a
    // playground that ignored TIDYCN_STYLE) would compare the wrong files and
    // could pass. The page reports the style and the upstream copy it loaded.
    const upstreamFolder = `/${path.basename(STYLE.playgroundUpstreamDir)}/`;
    if (served?.style !== STYLE.name || !served.upstream.includes(upstreamFolder)) {
      throw new Error(
        `The playground on port ${PORT} does not serve the ${STYLE.name} style: it reports ${JSON.stringify(served)}, expected style "${STYLE.name}" and an upstream copy from ${upstreamFolder}`
      );
    }

    missing = components.filter((name) => !available.includes(name));
    const queue = (onlyDemos ?? available).filter((name) => available.includes(name));
    const unknown = (onlyDemos ?? []).filter((name) => !available.includes(name));
    if (unknown.length > 0) throw new Error(`No demo named: ${unknown.join(", ")}`);

    const pending = [...queue];
    await Promise.all(
      Array.from({ length: Math.min(WORKERS, pending.length) }, async () => {
        while (pending.length > 0) {
          const demo = pending.shift();
          for (let attempt = 1; attempt <= 2; attempt++) {
            try {
              results[demo] = await compareDemo(demo);
              break;
            } catch (error) {
              results[demo] = { elements: 0, statesChecked: 0, structural: [`comparison crashed: ${error.message.split("\n")[0]}`], differences: [], known: [], classes: [] };
            }
          }
          printResult(demo, results[demo]);
        }
      })
    );
  } finally {
    server.kill();
  }

  const names = Object.keys(results).sort();
  const failing = names.filter((name) => results[name].differences.length > 0 || results[name].structural.length > 0);
  const totals = {
    components: components.length,
    compared: names.length,
    identical: names.length - failing.length,
    elements: names.reduce((sum, name) => sum + results[name].elements, 0),
    statesChecked: names.reduce((sum, name) => sum + results[name].statesChecked, 0),
    knownDifferences: names.reduce((sum, name) => sum + results[name].known.length, 0),
  };
  console.log(
    `\n${totals.identical}/${totals.compared} demos identical to upstream (${totals.elements} elements, ${totals.statesChecked} state snapshots, themes: ${themes.join(" + ")}).`
  );
  if (failing.length > 0) console.log(`Differences in: ${failing.join(", ")}`);
  if (missing.length > 0) console.log(`No demo for ${missing.length} component(s): ${missing.join(", ")}`);

  // Which generated classes did a demo put on an element, in any state?
  const catalog = JSON.parse(readFileSync(path.join(REPO_ROOT, STYLE.reportDir, "classes.json"), "utf8"));
  const rendered = new Set(names.flatMap((name) => results[name].classes));
  const notRendered = catalog.classes
    .filter((entry) => !rendered.has(entry.className))
    .map((entry) => ({ component: entry.component, className: entry.className }));
  totals.classes = catalog.classes.length;
  totals.classesRendered = totals.classes - notRendered.length;
  if (!onlyDemos) {
    console.log(`${totals.classesRendered}/${totals.classes} classes are on an element in a demo.`);
    if (notRendered.length > 0 && flag("--verbose")) {
      for (const entry of notRendered) console.log(`       not rendered: .${entry.className} (${entry.component})`);
    }
  }

  if (flag("--write-report")) {
    const report = {
      generatedAt: new Date().toISOString(),
      upstreamStyle: STYLE.upstream,
      themes,
      totals,
      classesNotRendered: notRendered,
      components: Object.fromEntries(
        names.map((name) => [
          name,
          {
            elements: results[name].elements,
            statesChecked: results[name].statesChecked,
            differences: results[name].differences.filter((d) => !d.derived).length,
            knownDifferences: results[name].known.map((d) => ({ element: d.element, property: d.property, reason: d.reason })),
          },
        ])
      ),
    };
    const reportPath = path.join(STYLE.reportDir, "compare-report.json");
    writeFileSync(path.join(REPO_ROOT, reportPath), `${JSON.stringify(report, null, 2)}\n`);
    console.log(`Wrote ${reportPath}`);
  }
  if (process.env.COMPARE_DUMP) {
    writeFileSync(process.env.COMPARE_DUMP, JSON.stringify(results, null, 1));
  }

  const missingFails = missing.length > 0 && !flag("--allow-missing") && !onlyDemos;
  process.exit(failing.length > 0 || missingFails ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
