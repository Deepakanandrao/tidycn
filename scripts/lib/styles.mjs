// Where each style's generated files are and how its registry items are named.
//
// The rules are those of packages/transformer/src/styles.ts (resolveStyles).
// That module is TypeScript and these scripts are plain Node, so the rules are
// repeated here. A unit test (styles.test.ts) fails when the two disagree.
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * @param {{ upstream: { defaultStyle: string, styles: Record<string, string> } }} mapping
 * @param {string} [requested] A style by Tidycn name ("rhea") or upstream name ("base-rhea"). Default: the default style.
 */
export function resolveStyle(mapping, requested) {
  const { defaultStyle, styles } = mapping.upstream;
  const name =
    requested === undefined
      ? defaultStyle
      : Object.keys(styles).find((key) => key === requested || styles[key] === requested);
  if (!name || !(name in styles)) {
    throw new Error(`Unknown style "${requested}". mapping.json has: ${styleNames(mapping).join(", ")}`);
  }
  const isDefault = name === defaultStyle;
  return {
    name,
    upstream: styles[name],
    isDefault,
    // Put in front of every registry item name of this style: "" or "rhea/".
    itemPrefix: isDefault ? "" : `${name}/`,
    // Holds ui/ and styles/.
    registryDir: isDefault ? "registry" : `registry/${name}`,
    // Holds classes.json, CLASSES.md, upstream-snapshot.json and compare-report.json. "" is the repository root.
    reportDir: isDefault ? "" : `registry/${name}`,
    playgroundUpstreamDir: isDefault ? "apps/playground/src/upstream" : `apps/playground/src/upstream-${name}`,
    // The shadcn preset a project of this style is created with: "base-rhea" -> "rhea".
    preset: styles[name].replace(/^base-/, ""),
  };
}

/** Every style name, the default one first. */
export function styleNames(mapping) {
  const { defaultStyle, styles } = mapping.upstream;
  return [defaultStyle, ...Object.keys(styles).filter((name) => name !== defaultStyle)];
}

export function readMapping(repoRoot) {
  return JSON.parse(readFileSync(path.join(repoRoot, "mapping.json"), "utf8"));
}

/** `--style rhea` from a script's arguments, or undefined. */
export function styleArgument(args) {
  const index = args.indexOf("--style");
  if (index === -1) return undefined;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error("--style needs a name, for example --style rhea");
  return value;
}
