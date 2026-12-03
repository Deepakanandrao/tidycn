#!/usr/bin/env node
// Install smoke test: proves the registry installs Tidycn components (never
// upstream shadcn/ui ones) into a fresh Vite + Base UI project, and that the
// result typechecks and builds.
//
//   node scripts/smoke-install.mjs [component ...]     (default: button card dialog input)
//
// Note: the components named on the command line are installed from the local
// registry.json. Their registryDependencies resolve to the published registry
// on GitHub, as they do for real users.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHADCN = process.env.SHADCN_VERSION ? `shadcn@${process.env.SHADCN_VERSION}` : "shadcn@latest";
const components = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ["button", "card", "dialog", "input"];

const failures = [];
const run = (cmd, args, cwd) => {
  console.log(`\n$ ${cmd} ${args.join(" ")}`);
  // stdin is closed so an unexpected CLI prompt fails the run instead of hanging.
  execFileSync(cmd, args, { cwd, stdio: ["ignore", "inherit", "inherit"] });
};

// 1. Static check: every dependency on an item this registry publishes must
//    use the registry's own address. A bare name resolves to upstream shadcn/ui.
const registry = JSON.parse(readFileSync(path.join(REPO_ROOT, "registry.json"), "utf8"));
const repo = registry.homepage.replace(/^https:\/\/github\.com\//, "").replace(/\/$/, "");
const itemNames = new Set(registry.items.map((item) => item.name));
for (const item of registry.items) {
  for (const dep of item.registryDependencies ?? []) {
    if (itemNames.has(dep)) {
      failures.push(`registry.json: "${item.name}" depends on bare "${dep}" (resolves to upstream); expected "${repo}/${dep}"`);
    }
  }
}
for (const name of components) {
  if (!itemNames.has(name)) failures.push(`registry.json has no item named "${name}"`);
}
if (failures.length > 0) fail();

// 2. Build installable item files from the local registry, scaffold a fresh
//    app, and install the components the way a user would.
const workDir = mkdtempSync(path.join(tmpdir(), "tidycn-smoke-"));
const itemsDir = path.join(workDir, "r");
const appDir = path.join(workDir, "app");
try {
  run("npx", ["-y", SHADCN, "build", "registry.json", "-o", itemsDir], REPO_ROOT);
  run("npx", ["-y", SHADCN, "init", "-t", "vite", "-b", "base", "-p", "nova", "-n", "app", "--no-monorepo", "-y"], workDir);
  for (const name of components) {
    run("npx", ["-y", SHADCN, "add", path.join(itemsDir, `${name}.json`), "--overwrite", "-y"], appDir);
  }

  // 3. Every UI file that this registry styles must carry .tcn-* classes.
  //    One without them is the upstream version.
  const styled = new Set(registry.items.filter((item) => item.css && item.type === "registry:ui").map((item) => item.name));
  const uiDir = path.join(appDir, "src", "components", "ui");
  const installed = readdirSync(uiDir).filter((file) => file.endsWith(".tsx"));
  for (const file of installed) {
    const name = file.replace(/\.tsx$/, "");
    if (styled.has(name) && !readFileSync(path.join(uiDir, file), "utf8").includes("tcn-")) {
      failures.push(`${file} was installed without .tcn-* classes (upstream version)`);
    }
  }
  for (const name of components) {
    if (!installed.includes(`${name}.tsx`)) failures.push(`${name}.tsx was not installed`);
  }
  const css = readFileSync(path.join(appDir, "src", "index.css"), "utf8");
  for (const name of components) {
    const item = registry.items.find((entry) => entry.name === name);
    const firstSelector = Object.keys(item.css?.["@layer components"] ?? {})[0]?.split(",")[0].trim();
    if (firstSelector && !css.includes(firstSelector)) {
      failures.push(`src/index.css is missing ${firstSelector} after installing ${name}`);
    }
  }
  if (failures.length > 0) fail();

  // 4. The installed components must typecheck and build with Tailwind v4.
  run("npm", ["run", "build"], appDir);
  console.log(`\nSmoke install passed: ${components.join(", ")} (${installed.length} UI files, all Tidycn).`);
} finally {
  if (!process.env.KEEP_SMOKE_DIR) rmSync(workDir, { recursive: true, force: true });
  else console.log(`Kept ${workDir}`);
}

function fail() {
  console.error(`\nSmoke install FAILED:\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
