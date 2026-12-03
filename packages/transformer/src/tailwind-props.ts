import { readFile } from "node:fs/promises";
import path from "node:path";
import { compile } from "@tailwindcss/node";
import postcss, { type AtRule, type ChildNode, type Container } from "postcss";
import type { Declaration } from "./merge-guards.js";

/**
 * Asks Tailwind which CSS declarations each utility produces, by compiling
 * `.probe { @apply <utility> }` against the playground's theme (the same
 * stylesheet the generated CSS is verified with).
 */
export async function loadDeclarations(
  repoRoot: string,
  utilities: string[]
): Promise<Map<string, Declaration[]>> {
  const result = new Map<string, Declaration[]>();
  const unique = [...new Set(utilities)];
  for (const utility of unique) result.set(utility, []);
  if (unique.length === 0) return result;

  const stylesheetDir = path.join(repoRoot, "apps", "playground", "src");
  const theme = (await readFile(path.join(stylesheetDir, "index.css"), "utf8"))
    // The generated bundle is the transformer's own output; leave it out.
    .replace(/@import\s+["'][^"']*registry\/styles\/tidycn\.css["'];?/g, "");
  const probes = unique
    .map((utility, index) => `.tcn-probe-${index} { @apply ${utility}; }`)
    .join("\n");

  const compiler = await compile(`${theme}\n@layer components {\n${probes}\n}\n`, {
    base: stylesheetDir,
    onDependency() {},
  });
  const root = postcss.parse(compiler.build([]));

  const collect = (
    container: Container<ChildNode>,
    selector: string,
    conditions: string[],
    into: Declaration[]
  ): void => {
    container.each((node) => {
      if (node.type === "decl") {
        into.push({ selector, property: node.prop, conditions });
      } else if (node.type === "rule") {
        collect(node, `${selector} ${node.selector}`, conditions, into);
      } else if (node.type === "atrule") {
        collect(node, selector, [...conditions, `@${node.name} ${node.params}`], into);
      }
    });
  };

  // Tailwind flattens variants into the selector (`.tcn-probe-3:hover`) and
  // wraps some rules in at-rules (`@media (hover: hover)`), so match every rule
  // that mentions a probe class and record where it sits.
  const probePattern = /\.tcn-probe-(\d+)(?!\d)/g;
  root.walkRules((rule) => {
    const match = /\.tcn-probe-(\d+)(?!\d)/.exec(rule.selector);
    if (!match) return;
    const utility = unique[Number(match[1])];
    const conditions: string[] = [];
    for (let parent = rule.parent; parent && parent.type !== "root"; parent = parent.parent) {
      if (parent.type === "rule") return; // nested rule: its probe ancestor collects it
      if (parent.type === "atrule") {
        const atRule = parent as AtRule;
        if (atRule.name !== "layer") conditions.unshift(`@${atRule.name} ${atRule.params}`);
      }
    }
    collect(rule, rule.selector.replace(probePattern, "&"), conditions, result.get(utility)!);
  });

  return result;
}
