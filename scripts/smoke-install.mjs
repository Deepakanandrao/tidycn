#!/usr/bin/env node
// Install smoke test: proves the registry installs Tidycn components (never
// upstream shadcn/ui ones) into a fresh Vite + Base UI project, and that the
// result typechecks and builds.
//
//   node scripts/smoke-install.mjs [component ...]   default: button card dialog input
//   node scripts/smoke-install.mjs --all             every component, then tidycn-styles
//   node scripts/smoke-install.mjs --style rhea ...  the same for another style
//
// One style per run: the default style of mapping.json, or the one named with
// --style. Components are named without the style ("button"); the script
// installs that style's items ("rhea/button") into a project created with that
// style's shadcn preset.
//
// Everything is installed from the local registry.json, dependencies included,
// so the test checks the working tree and not what is published on GitHub.
//
// Environment: SHADCN_VERSION (default "latest"), KEEP_SMOKE_DIR=1 keeps the app.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readMapping, resolveStyle, styleArgument, styleNames } from "./lib/styles.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHADCN = process.env.SHADCN_VERSION ? `shadcn@${process.env.SHADCN_VERSION}` : "shadcn@latest";

const args = process.argv.slice(2).filter((arg) => arg !== "--");
const installAll = args.includes("--all");
const mapping = readMapping(REPO_ROOT);
const allStyles = styleNames(mapping).map((name) => resolveStyle(mapping, name));
// One of allStyles, so a style can be compared with ===.
const style = allStyles.find((entry) => entry.name === resolveStyle(mapping, styleArgument(args)).name);
const named = args.filter((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--style");

const failures = [];
let workDir = null;
const run = (cmd, cmdArgs, cwd) => {
  console.log(`\n$ ${cmd} ${cmdArgs.length > 12 ? `${cmdArgs.slice(0, 4).join(" ")} ... (${cmdArgs.length} arguments)` : cmdArgs.join(" ")}`);
  // stdin is closed so an unexpected CLI prompt fails the run instead of hanging.
  execFileSync(cmd, cmdArgs, { cwd, stdio: ["ignore", "inherit", "inherit"], timeout: 15 * 60 * 1000 });
};

const registry = JSON.parse(readFileSync(path.join(REPO_ROOT, "registry.json"), "utf8"));
const { version } = JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
const repo = registry.homepage.replace(/^https:\/\/github\.com\//, "").replace(/\/$/, "");
const itemsByName = new Map(registry.items.map((item) => [item.name, item]));
/** The style an item belongs to, from its name: "rhea/button" -> rhea, "button" -> the default style. */
const styleOfItem = (name) => allStyles.find((entry) => !entry.isDefault && name.startsWith(entry.itemPrefix)) ?? allStyles[0];
/** "button" -> "rhea/button" in the Rhea style; unchanged in the default style. */
const itemName = (component) => `${style.itemPrefix}${component}`;
const componentName = (name) => name.slice(styleOfItem(name).itemPrefix.length);
const uiItems = registry.items.filter((item) => item.type === "registry:ui" && styleOfItem(item.name) === style);
const components = installAll ? uiItems.map((item) => componentName(item.name)) : named.length > 0 ? named : ["button", "card", "dialog", "input"];

/** "owner/repo/button#v1.2.3" -> "button"; anything else -> null. */
const ownDependencyName = (dependency) => {
  const [address] = dependency.split("#");
  return address.startsWith(`${repo}/`) ? address.slice(repo.length + 1) : null;
};
const firstSelector = (item) => Object.keys(item.css?.["@layer components"] ?? {})[0]?.split(",")[0].trim();

// 1. Static checks on registry.json, for the items of every style.
for (const item of registry.items) {
  const itemStyle = styleOfItem(item.name);
  const ownDependencies = new Set();
  for (const dependency of item.registryDependencies ?? []) {
    // A bare name resolves to upstream shadcn/ui instead of this registry.
    if (itemsByName.has(dependency)) {
      failures.push(`registry.json: "${item.name}" depends on bare "${dependency}" (resolves to upstream); expected "${repo}/${dependency}#v${version}"`);
      continue;
    }
    const name = ownDependencyName(dependency);
    if (!name) continue;
    ownDependencies.add(name);
    // A release and its dependencies must come from the same tag (RELEASING.md).
    if (dependency !== `${repo}/${name}#v${version}`) {
      failures.push(`registry.json: "${item.name}" depends on "${dependency}"; expected "${repo}/${name}#v${version}" (package.json version)`);
    }
    if (!itemsByName.has(name)) failures.push(`registry.json: "${item.name}" depends on unknown item "${name}"`);
    // A component of one style must not pull in a component of another. Hooks
    // and lib files are the same for every style and are published once.
    const dependencyItem = itemsByName.get(name);
    if (dependencyItem?.type === "registry:ui" && styleOfItem(name) !== itemStyle) {
      failures.push(`registry.json: "${item.name}" (${itemStyle.name}) depends on "${name}", a component of the ${styleOfItem(name).name} style`);
    }
  }
  // A component that imports another one must list it as a dependency. The CLI
  // then writes the dependency's CSS first, and the later rules win in CSS the
  // way the later classes win in upstream's class list.
  for (const file of item.files ?? []) {
    if (item.type !== "registry:ui") continue;
    // The CLI installs a UI file under its file name, whatever folder it is in
    // here. Each style keeps its files in its own folder.
    if (!file.path.startsWith(`${itemStyle.registryDir}/ui/`)) {
      failures.push(`registry.json: "${item.name}" (${itemStyle.name}) has the file ${file.path}; expected one in ${itemStyle.registryDir}/ui/`);
      continue;
    }
    const source = readFileSync(path.join(REPO_ROOT, file.path), "utf8");
    for (const match of source.matchAll(/from\s+["']\.\/([a-z0-9-]+)["']/g)) {
      const imported = `${itemStyle.itemPrefix}${match[1]}`;
      if (itemsByName.has(imported) && !ownDependencies.has(imported)) {
        failures.push(`registry.json: "${item.name}" imports ./${match[1]} but does not list "${imported}" in registryDependencies`);
      }
    }
  }
}
for (const name of components) {
  if (!itemsByName.has(itemName(name))) failures.push(`registry.json has no item named "${itemName(name)}"`);
}
// With nothing to install, `shadcn add` would open its component picker.
if (components.length === 0) failures.push(`registry.json has no components of the ${style.name} style`);
// The full bundle is plain CSS for existing components. As a "registry:style"
// the CLI treats it as a new style and asks before overwriting the project's.
for (const entry of allStyles) {
  const bundle = `${entry.itemPrefix}tidycn-styles`;
  if (itemsByName.get(bundle)?.type !== "registry:item") {
    failures.push(`registry.json: "${bundle}" must have type "registry:item", got "${itemsByName.get(bundle)?.type}"`);
  }
}
if (failures.length > 0) fail();

// 2. Build installable item files from the local registry and point their
//    dependencies at each other, then scaffold a fresh app and install the
//    components the way a user would.
workDir = mkdtempSync(path.join(tmpdir(), "tidycn-smoke-"));
const itemsDir = path.join(workDir, "r");
const appDir = path.join(workDir, "app");
// `shadcn build` writes "rhea/button" to r/rhea/button.json.
const itemFile = (name) => path.join(itemsDir, `${name}.json`);
const componentFile = (component) => itemFile(itemName(component));
try {
  run("npx", ["-y", SHADCN, "build", "registry.json", "-o", itemsDir], REPO_ROOT);
  for (const item of registry.items) {
    const built = JSON.parse(readFileSync(itemFile(item.name), "utf8"));
    if (!built.registryDependencies) continue;
    built.registryDependencies = built.registryDependencies.map((dependency) => {
      const name = ownDependencyName(dependency);
      return name ? itemFile(name) : dependency;
    });
    writeFileSync(itemFile(item.name), `${JSON.stringify(built, null, 2)}\n`);
  }

  run("npx", ["-y", SHADCN, "init", "-t", "vite", "-b", "base", "-p", style.preset, "-n", "app", "--no-monorepo", "-y"], workDir);
  // One call for everything, like `shadcn add a b c`.
  run("npx", ["-y", SHADCN, "add", ...components.map(componentFile), "--overwrite", "-y"], appDir);

  // 3. Every UI file that this registry styles must carry .tcn-* classes.
  //    One without them is the upstream version.
  const styled = new Set(uiItems.filter((item) => item.css).map((item) => componentName(item.name)));
  const uiDir = path.join(appDir, "src", "components", "ui");
  const installed = readdirSync(uiDir).filter((file) => file.endsWith(".tsx")).map((file) => file.replace(/\.tsx$/, ""));
  for (const name of installed) {
    if (styled.has(name) && !readFileSync(path.join(uiDir, `${name}.tsx`), "utf8").includes("tcn-")) {
      failures.push(`${name}.tsx was installed without .tcn-* classes (upstream version)`);
    }
  }
  for (const name of components) {
    if (!installed.includes(name)) failures.push(`${name}.tsx was not installed`);
  }

  // 4. Each installed component's rules are in the stylesheet, after the rules
  //    of the components it depends on.
  const cssPath = path.join(appDir, "src", "index.css");
  const checkStylesheet = (label) => {
    const css = readFileSync(cssPath, "utf8");
    const position = (item) => {
      const selector = firstSelector(item);
      return selector ? css.search(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`)) : -1;
    };
    for (const name of installed) {
      const item = itemsByName.get(itemName(name));
      if (!item?.css) continue;
      const own = position(item);
      if (own === -1) {
        failures.push(`${label}: src/index.css is missing ${firstSelector(item)} after installing ${name}`);
        continue;
      }
      for (const dependency of item.registryDependencies ?? []) {
        const dependencyItem = itemsByName.get(ownDependencyName(dependency) ?? "");
        if (!dependencyItem?.css) continue;
        const before = position(dependencyItem);
        if (before === -1 || before > own) {
          failures.push(`${label}: ${firstSelector(dependencyItem)} (${dependencyItem.name}) must come before ${firstSelector(item)} (${name}) in src/index.css`);
        }
      }
    }
  };
  checkStylesheet("after install");
  if (failures.length > 0) fail();

  // 5. The installed components must typecheck and build with Tailwind v4.
  //    Unused-import checks are off: upstream's scroll-area ships an unused
  //    React import, which fails this build for plain shadcn/ui as well.
  for (const file of ["tsconfig.app.json", "tsconfig.json"]) {
    const tsconfigPath = path.join(appDir, file);
    const tsconfig = readFileSync(tsconfigPath, "utf8");
    writeFileSync(tsconfigPath, tsconfig.replace(/("noUnused(?:Locals|Parameters)":\s*)true/g, "$1false"));
  }
  run("npm", ["run", "build"], appDir);

  if (installAll) {
    // 6. Installing a component again must not move its rules behind the
    //    components that restyle it.
    run("npx", ["-y", SHADCN, "add", componentFile("label"), componentFile("separator"), componentFile("button"), "--overwrite", "-y"], appDir);
    checkStylesheet("after installing label, separator and button again");

    // 7. The full bundle installs without a prompt (stdin is closed) and
    //    leaves a stylesheet that still builds.
    const bundle = itemName("tidycn-styles");
    run("npx", ["-y", SHADCN, "add", itemFile(bundle), "-y"], appDir);
    checkStylesheet(`after installing ${bundle}`);
    const css = readFileSync(cssPath, "utf8");
    const missing = Object.keys(itemsByName.get(bundle).css["@layer components"]).filter((selector) => !css.includes(selector.split(",")[0].trim()));
    if (missing.length > 0) failures.push(`${bundle}: ${missing.length} rules are missing from src/index.css, first: ${missing[0]}`);
    if (failures.length > 0) fail();
    run("npm", ["run", "build"], appDir);
  }

  console.log(`\nSmoke install passed (${style.name} style): ${components.length > 8 ? `${components.length} components` : components.join(", ")} (${installed.length} UI files, all Tidycn)${installAll ? `, then ${itemName("tidycn-styles")}` : ""}.`);
} finally {
  cleanUp();
}

function cleanUp() {
  if (!workDir) return;
  if (!process.env.KEEP_SMOKE_DIR) rmSync(workDir, { recursive: true, force: true });
  else console.log(`Kept ${workDir}`);
}

function fail() {
  console.error(`\nSmoke install FAILED:\n  - ${failures.join("\n  - ")}`);
  cleanUp();
  process.exit(1);
}
