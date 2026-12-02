import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");
const require = createRequire(import.meta.url);

const UTILITY_PREFIXES = [
  "m-",
  "mx-",
  "my-",
  "mt-",
  "mb-",
  "ms-",
  "me-",
  "p-",
  "px-",
  "py-",
  "pt-",
  "pb-",
  "ps-",
  "pe-",
  "d-",
  "text-",
  "bg-",
  "border-",
  "rounded-",
  "col",
  "row-",
  "g-",
  "gx-",
  "gy-",
  "gap-",
  "offset-",
  "order-",
  "flex-",
  "justify-",
  "align-",
  "float-",
  "position-",
  "top-",
  "bottom-",
  "start-",
  "end-",
  "translate-",
  "w-",
  "h-",
  "mw-",
  "mh-",
  "vw-",
  "vh-",
  "min-",
  "fs-",
  "fst-",
  "fw-",
  "lh-",
  "font-",
  "opacity-",
  "overflow-",
  "shadow",
  "user-select-",
  "pe-",
  "z-",
  "link-",
  "object-fit-",
  "focus-ring",
  "ratio",
  "vstack",
  "hstack",
  "vr",
  "visually-hidden",
  "stretched-link",
  "clearfix",
  "sticky-",
  "fixed-",
  "visible",
  "invisible",
];

function isUtilityClass(name: string): boolean {
  return UTILITY_PREFIXES.some((prefix) =>
    prefix.endsWith("-") ? name.startsWith(prefix) : name === prefix || name.startsWith(`${prefix}-`)
  );
}

async function main(): Promise<void> {
  const bootstrapCssPath = require.resolve("bootstrap/dist/css/bootstrap.css");
  const css = await readFile(bootstrapCssPath, "utf8");
  const root = postcss.parse(css);

  const allClasses = new Set<string>();

  root.walkRules((rule) => {
    selectorParser((selectors) => {
      selectors.walkClasses((node) => {
        allClasses.add(node.value);
      });
    }).processSync(rule.selector);
  });

  const componentClasses = Array.from(allClasses)
    .filter((name) => !isUtilityClass(name))
    .sort();

  const outPath = path.join(REPO_ROOT, "bootstrap-classes.json");
  await writeFile(
    outPath,
    `${JSON.stringify(
      {
        source: "bootstrap/dist/css/bootstrap.css",
        totalExtracted: allClasses.size,
        componentClassCount: componentClasses.length,
        classes: componentClasses,
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  console.log(
    `Extracted ${componentClasses.length} Bootstrap component/state classes (from ${allClasses.size} total) -> bootstrap-classes.json`
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
