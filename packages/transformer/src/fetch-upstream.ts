import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveStyles, selectStyles, type StoredMappingConfig } from "./styles.js";
import type { UpstreamRegistryItem } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

const UPSTREAM_BASE_REGISTRY_TS_URL =
  "https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/_registry.ts";

interface CliOptions {
  /** `--style rhea` or `--style nova,rhea`. Without it, every style of mapping.json. */
  styles?: string[];
  components?: string[];
  all: boolean;
}

function parseCliArgs(argv: string[]): CliOptions {
  let styles: string[] | undefined;
  let components: string[] | undefined;
  let all = false;

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--style" && argv[i + 1]) {
      styles = argv[++i]
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    } else if (argv[i] === "--components" && argv[i + 1]) {
      components = argv[++i]
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    } else if (argv[i] === "--all") {
      all = true;
    }
  }

  return { styles, components, all };
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
}

async function discoverAllBaseUiComponents(): Promise<string[]> {
  const response = await fetch(UPSTREAM_BASE_REGISTRY_TS_URL);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch upstream Base UI _registry.ts: ${response.status} ${response.statusText}`
    );
  }
  const text = await response.text();
  return Array.from(
    new Set(Array.from(text.matchAll(/name:\s*"([^"]+)"/g), (m) => m[1]))
  );
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  });
  await Promise.all(runners);
}

async function main(): Promise<void> {
  const mappingPath = path.join(REPO_ROOT, "mapping.json");
  const mapping = JSON.parse(await readFile(mappingPath, "utf8")) as StoredMappingConfig;
  const cli = parseCliArgs(process.argv.slice(2));

  const styles = selectStyles(resolveStyles(mapping.upstream), cli.styles);
  const targetComponents = cli.all
    ? await discoverAllBaseUiComponents()
    : (cli.components ?? Object.keys(mapping.components));

  for (const { upstream: style } of styles) {
    await fetchStyle(mapping, style, targetComponents);
  }
}

async function fetchStyle(
  mapping: StoredMappingConfig,
  style: string,
  targetComponents: string[]
): Promise<void> {
  const cacheDir = path.join(REPO_ROOT, "upstream-cache", style);
  await mkdir(cacheDir, { recursive: true });

  console.log(`Fetching ${targetComponents.length} Base UI component(s) from style "${style}"...`);

  // The hooks mapping.json lists are published once for all styles, so each
  // style's copy is fetched even if none of its components asks for it.
  const hookDeps = new Set<string>(mapping.hooks ?? []);
  const componentSet = new Set(targetComponents);
  const fetched: string[] = [];
  const skippedEmpty: string[] = [];

  await runWithConcurrency(targetComponents, 8, async (name) => {
    const url = `${mapping.upstream.registryBaseUrl}/${style}/${name}.json`;
    const item = await fetchJson<UpstreamRegistryItem>(url);

    if (!item.files || item.files.length === 0) {
      skippedEmpty.push(name);
      return;
    }

    for (const dep of item.registryDependencies ?? []) {
      if (!componentSet.has(dep) && !dep.startsWith("http")) {
        hookDeps.add(dep);
      }
    }

    const outPath = path.join(cacheDir, `${name}.json`);
    await writeFile(outPath, `${JSON.stringify(item, null, 2)}\n`, "utf8");
    fetched.push(name);
  });

  // Fetch non-UI registry dependencies (such as hooks like use-mobile)
  const extraDeps = Array.from(hookDeps).sort();
  if (extraDeps.length > 0) {
    console.log(`Fetching ${extraDeps.length} auxiliary registry item(s): ${extraDeps.join(", ")}...`);
    await runWithConcurrency(extraDeps, 4, async (name) => {
      const url = `${mapping.upstream.registryBaseUrl}/${style}/${name}.json`;
      const item = await fetchJson<UpstreamRegistryItem>(url);
      const outPath = path.join(cacheDir, `${name}.json`);
      await writeFile(outPath, `${JSON.stringify(item, null, 2)}\n`, "utf8");
    });
  }

  // Write manifest of fetched components for auto-mapping
  const manifestPath = path.join(cacheDir, "_manifest.json");
  await writeFile(
    manifestPath,
    `${JSON.stringify(
      {
        style,
        components: fetched.sort(),
        hooks: extraDeps,
        skippedEmpty: skippedEmpty.sort(),
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  console.log(
    `Upstream fetch complete: ${fetched.length} UI component(s), ${extraDeps.length} auxiliary item(s), ${skippedEmpty.length} empty skipped (${skippedEmpty.join(", ") || "none"}).`
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
