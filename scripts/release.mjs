#!/usr/bin/env node
// Prepares a release on the dev branch: sets the version, points every
// dependency inside registry.json at the new tag, commits and tags.
// Nothing is pushed. See RELEASING.md.
//
//   node scripts/release.mjs 0.2.0
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const git = (...args) => execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" }).trim();
const stop = (message) => {
  console.error(`release: ${message}`);
  process.exit(1);
};

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  stop("pass the version to release, for example: node scripts/release.mjs 0.2.0");
}
const tag = `v${version}`;

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
if (branch !== "dev") stop(`releases are cut from dev, but the current branch is ${branch}`);
if (git("status", "--porcelain", "--untracked-files=no") !== "") {
  stop("commit or discard the changes to tracked files first");
}
if (git("tag", "--list", tag) !== "") stop(`tag ${tag} already exists`);

const packagePath = path.join(REPO_ROOT, "package.json");
const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
const previous = packageJson.version;
const parts = (value) => String(value).split(".").map(Number);
const [next, current] = [parts(version), parts(previous)];
const firstDifference = next.findIndex((part, index) => part !== current[index]);
if (firstDifference === -1 || next[firstDifference] < current[firstDifference]) {
  stop(`${version} is not newer than the current version ${previous}`);
}

packageJson.version = version;
writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);

// The transformer writes each dependency on one of this registry's own items
// as "owner/repo/name#v<version>". Move those to the new tag, so the release
// installs its own versions of them.
const registryPath = path.join(REPO_ROOT, "registry.json");
const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const repo = registry.homepage.replace(/^https:\/\/github\.com\//, "").replace(/\/$/, "");
const itemNames = new Set(registry.items.map((item) => item.name));
let moved = 0;
for (const item of registry.items) {
  if (!item.registryDependencies) continue;
  item.registryDependencies = item.registryDependencies.map((dependency) => {
    const [address] = dependency.split("#");
    const name = address.startsWith(`${repo}/`) ? address.slice(repo.length + 1) : address;
    if (!itemNames.has(name)) return dependency;
    moved += 1;
    return `${repo}/${name}#${tag}`;
  });
}
writeFileSync(registryPath, `${JSON.stringify(registry, null, 2)}\n`);

git("add", "package.json", "registry.json");
git("commit", "-m", `release: ${tag}`);
git("tag", "-a", tag, "-m", `Tidycn ${tag}`);

console.log(`Prepared ${tag}: version ${previous} -> ${version}, ${moved} dependencies now point at ${tag}.`);
console.log("Nothing was pushed. To publish by hand:");
console.log(`  git push --atomic origin ${tag} dev dev:main`);
