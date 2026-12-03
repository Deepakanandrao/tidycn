#!/usr/bin/env node
// Style comparison: renders every playground demo from upstream shadcn/ui and
// from Tidycn, and diffs the computed styles of every element.
//
//   node scripts/compare-styles.mjs [--demo a,b] [--themes light,dark]
//                                   [--allow-missing] [--write-report] [--verbose]
//
// For each demo and theme it compares these states on both sides:
//   rest; :hover, :focus(-visible/-within) and :active forced on every element;
//   aria-invalid and disabled set on every element; and each trigger opened in
//   turn (click, hover for tooltips and hover cards, right-click for context
//   menus), again at rest and with hover and focus forced.
//
// Exits 1 if any difference is not listed in scripts/compare/known-differences.json,
// or if a component in mapping.json has no demo (unless --allow-missing).
//
// Uses the installed Google Chrome through playwright-core; nothing is downloaded.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.COMPARE_PORT ?? 4610);
const BASE_URL = `http://localhost:${PORT}`;
const WORKERS = Number(process.env.COMPARE_WORKERS ?? 4);
const SNAPSHOT_SOURCE = readFileSync(path.join(REPO_ROOT, "scripts/compare/snapshot.js"), "utf8");
const KNOWN = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts/compare/known-differences.json"), "utf8"));

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const onlyDemos = option("--demo")?.split(",");
const themes = option("--themes")?.split(",") ?? ["light", "dark"];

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

async function startServer() {
  const child = spawn("pnpm", ["--filter", "@tidycn/playground", "exec", "vite", "--port", String(PORT), "--strictPort"], {
    cwd: REPO_ROOT,
    stdio: ["ignore", "pipe", "pipe"],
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

/** Waits for transitions and finite animations to end; freezes infinite ones at their start. */
async function settle(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline) {
      const running = [];
      for (const animation of document.getAnimations()) {
        const timing = animation.effect?.getComputedTiming();
        if (timing && timing.iterations === Infinity) {
          animation.pause();
          animation.currentTime = 0;
        } else if (animation.playState === "running" || animation.playState === "pending") {
          running.push(animation);
        }
      }
      if (running.length === 0) break;
      await Promise.race([
        Promise.all(running.map((animation) => animation.finished.catch(() => {}))),
        new Promise((resolve) => setTimeout(resolve, 250)),
      ]);
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function forceAll(cdp, pseudoClasses) {
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "body *" });
  await Promise.all(
    nodeIds.map((nodeId) => cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: pseudoClasses }))
  );
}

async function snapshotWithForcedStates(page, cdp, states, prefix) {
  await settle(page);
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

async function collectSide(page, cdp, demo, side, theme) {
  const url = `${BASE_URL}/compare.html?demo=${demo}&side=${side}&theme=${theme}`;
  const states = {};
  const load = async () => {
    await page.goto(url);
    await page.waitForFunction(() => window.__TIDYCN_READY__ === true);
    await page.mouse.move(0, 0);
  };

  await load();
  await snapshotWithForcedStates(page, cdp, states, "rest");

  for (const kind of ["invalid", "disabled"]) {
    await load();
    await setSyntheticAttributes(page, kind);
    await settle(page);
    states[kind] = await page.evaluate(SNAPSHOT_SOURCE);
  }

  await load();
  const triggerCount = await page.locator(TRIGGER_SELECTOR).count();
  for (let index = 0; index < triggerCount; index++) {
    const trigger = page.locator(TRIGGER_SELECTOR).nth(index);
    const slot = (await trigger.getAttribute("data-slot").catch(() => "")) ?? "";
    try {
      if (/^(tooltip|hover-card)-trigger$/.test(slot)) {
        await trigger.hover({ timeout: 2000 });
        await page.waitForTimeout(900);
      } else if (slot === "context-menu-trigger") {
        await trigger.click({ button: "right", timeout: 2000 });
      } else {
        await trigger.click({ timeout: 2000 });
      }
    } catch {
      states[`open:${index}`] = [];
      continue;
    }
    await snapshotWithForcedStates(page, cdp, states, `open:${index}`);

    await page.keyboard.press("Escape");
    await page.mouse.move(0, 0);
    await settle(page);
    if ((await trigger.getAttribute("aria-expanded").catch(() => null)) === "true") {
      await trigger.click({ timeout: 2000 }).catch(() => {});
      await settle(page);
    }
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
        if (left[property] !== right[property]) {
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

// One browser per demo: a long-lived Chrome dies after a few dozen forced-state
// passes, and a fresh process keeps one demo's crash from failing the rest.
async function compareDemo(demo) {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");

  const result = { elements: 0, statesChecked: 0, structural: [], differences: [], known: [] };
  // key -> grouped difference
  const grouped = new Map();
  try {
    for (const theme of themes) {
      const upstream = await collectSide(page, cdp, demo, "upstream", theme);
      const tidy = await collectSide(page, cdp, demo, "tidy", theme);
      for (const state of new Set([...Object.keys(upstream), ...Object.keys(tidy)])) {
        const left = upstream[state] ?? [];
        const right = tidy[state] ?? [];
        result.statesChecked++;
        if (state === "rest" && theme === themes[0]) result.elements = left.length;
        const { structural, differences } = diffSnapshots(left, right);
        if (structural) result.structural.push(`${theme}/${state}: ${structural}`);
        const hasDirect = differences.some((d) => !DERIVED_PROPERTIES.has(d.property));
        for (const difference of differences) {
          const derived = hasDirect && DERIVED_PROPERTIES.has(difference.property);
          const key = [difference.index, difference.pseudo, difference.property, difference.upstream, difference.tidy].join("|");
          const entry = grouped.get(key) ?? { ...difference, derived, where: [] };
          entry.derived = entry.derived && derived;
          entry.where.push(`${theme}/${state}`);
          grouped.set(key, entry);
        }
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }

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
  const mapping = JSON.parse(readFileSync(path.join(REPO_ROOT, "mapping.json"), "utf8"));
  const components = Object.keys(mapping.components).sort();

  const server = await startServer();
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = {};
  let missing = [];
  try {
    const probe = await browser.newPage();
    await probe.goto(`${BASE_URL}/compare.html?demo=button&side=tidy&theme=light`);
    await probe.waitForFunction(() => window.__TIDYCN_READY__ === true);
    const available = await probe.evaluate(() => window.__TIDYCN_DEMOS__);
    await probe.close();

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
              results[demo] = { elements: 0, statesChecked: 0, structural: [`comparison crashed: ${error.message.split("\n")[0]}`], differences: [], known: [] };
            }
          }
          printResult(demo, results[demo]);
        }
      })
    );
  } finally {
    await browser.close();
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

  if (flag("--write-report")) {
    const report = {
      generatedAt: new Date().toISOString(),
      upstreamStyle: mapping.upstream.style,
      themes,
      totals,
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
    writeFileSync(path.join(REPO_ROOT, "compare-report.json"), `${JSON.stringify(report, null, 2)}\n`);
    console.log("Wrote compare-report.json");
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
