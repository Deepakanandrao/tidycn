import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import {
  resolveStyles,
  selectStyles,
  type StoredMappingConfig,
  type StyleTarget,
} from "../../packages/transformer/src/styles";

const repoRoot = path.resolve(__dirname, "../..");
const registry = path.join(repoRoot, "registry");

// The site and the comparison page show one style. TIDYCN_STYLE picks it
// ("rhea"); without it, the default style of mapping.json.
const mapping = JSON.parse(
  readFileSync(path.join(repoRoot, "mapping.json"), "utf8")
) as StoredMappingConfig;
const styles = resolveStyles(mapping.upstream);
const defaultStyle = styles[0];
const style = process.env.TIDYCN_STYLE
  ? selectStyles(styles, [process.env.TIDYCN_STYLE])[0]
  : defaultStyle;

/**
 * The source imports the default style's files by path: registry/ui,
 * registry/styles, src/upstream, classes.json and compare-report.json. For
 * another style, every one of those imports is answered with that style's copy,
 * so the same pages and demos show and compare it.
 */
function serveStyle(from: StyleTarget, to: StyleTarget): Plugin {
  const at = (...parts: string[]) => path.join(repoRoot, ...parts);
  const swaps: Array<[string, string]> = [
    [at(from.registryDir, "ui") + path.sep, at(to.registryDir, "ui") + path.sep],
    [at(from.registryDir, "styles") + path.sep, at(to.registryDir, "styles") + path.sep],
    [at(from.playgroundUpstreamDir) + path.sep, at(to.playgroundUpstreamDir) + path.sep],
    [at(from.reportDir, "classes.json"), at(to.reportDir, "classes.json")],
    [at(from.reportDir, "compare-report.json"), at(to.reportDir, "compare-report.json")],
  ];

  return {
    name: "tidycn-serve-style",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!importer) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!resolved || resolved.external) return null;
      for (const [fromPath, toPath] of swaps) {
        if (resolved.id.startsWith(fromPath)) {
          return { ...resolved, id: toPath + resolved.id.slice(fromPath.length) };
        }
      }
      return null;
    },
  };
}

export default defineConfig({
  // Each style resolves imports its own way, so it gets its own dependency
  // cache. Two servers (one per style) can then run at the same time.
  cacheDir: style.isDefault ? "node_modules/.vite" : `node_modules/.vite-${style.name}`,
  plugins: [...(style.isDefault ? [] : [serveStyle(defaultStyle, style)]), react(), tailwindcss()],
  define: {
    // Read by the comparison page, so the driver can refuse to compare a style
    // the server is not serving.
    __TIDYCN_STYLE__: JSON.stringify(style.name),
  },
  resolve: {
    alias: [
      // Registry files import hooks and lib files the way an installed project
      // does. The shadcn CLI rewrites these two aliases on install; here they
      // point at the registry's own copies.
      { find: /^@\/hooks\//, replacement: `${registry}/hooks/` },
      { find: /^@\/lib\//, replacement: `${registry}/lib/` },
      // Tailwind resolves the @import in index.css itself and only looks at
      // aliases, so the stylesheet of another style is swapped in here.
      ...(style.isDefault
        ? []
        : [
            {
              find: /^(?:\.\.\/)+registry\/styles\/tidycn\.css$/,
              replacement: path.join(repoRoot, style.registryDir, "styles", "tidycn.css"),
            },
          ]),
    ],
  },
  server: {
    fs: {
      allow: [repoRoot],
    },
  },
});
