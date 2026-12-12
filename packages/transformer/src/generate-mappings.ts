import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Node, Project } from "ts-morph";
import {
  PASSED_CLASS_SEPARATOR,
  findCvaDeclarations,
  findSlotClassTargets,
  getStringLiteralValue,
  isStringTernary,
  normalizeConditionKey,
} from "./ast-helpers.js";
import {
  resolveStyles,
  selectStyles,
  type StoredClassRule as ClassRuleMapping,
  type StoredComponentMapping as ComponentMapping,
  type StoredCvaMapping as CvaMapping,
  type StoredMappingConfig as MappingConfig,
} from "./styles.js";
import { splitMarkerAndUtilityTokens } from "./tokens.js";
import type { UpstreamRegistryItem } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

interface BootstrapSlotEntry {
  className: string;
  aliases?: string[];
}

/**
 * Curated Bootstrap 5 naming dictionary for shadcn Base UI slots.
 * All names use the `tcn-` prefix and must remain globally unique across components.
 */
const BOOTSTRAP_SLOT_MAP: Record<string, BootstrapSlotEntry> = {
  // Forms
  textarea: { className: "tcn-form-textarea", aliases: ["tcn-textarea"] },
  label: { className: "tcn-form-label", aliases: ["tcn-label"] },
  checkbox: { className: "tcn-form-check-input", aliases: ["tcn-checkbox"] },
  switch: { className: "tcn-form-switch", aliases: ["tcn-switch"] },
  "select-trigger": { className: "tcn-form-select", aliases: ["tcn-select-trigger"] },
  "radio-group-item": { className: "tcn-form-radio", aliases: ["tcn-radio-group-item"] },
  "slider-track": { className: "tcn-form-range-track", aliases: ["tcn-slider-track"] },
  "slider-thumb": { className: "tcn-form-range-thumb", aliases: ["tcn-slider-thumb"] },
  "input-group-addon": { className: "tcn-input-group-text", aliases: ["tcn-input-group-addon"] },

  // Navigation & disclosure
  "accordion-trigger": { className: "tcn-accordion-trigger", aliases: ["tcn-accordion-button"] },
  "accordion-content": { className: "tcn-accordion-content", aliases: ["tcn-accordion-body"] },
  "pagination-link": { className: "tcn-pagination-link", aliases: ["tcn-page-link"] },
  "pagination-item": { className: "tcn-pagination-item", aliases: ["tcn-page-item"] },

  // Menus & overlays
  "dropdown-menu-content": { className: "tcn-dropdown-menu", aliases: ["tcn-dropdown-menu-content"] },
  "dropdown-menu-item": { className: "tcn-dropdown-item", aliases: ["tcn-dropdown-menu-item"] },
  "dropdown-menu-separator": { className: "tcn-dropdown-divider", aliases: ["tcn-dropdown-menu-separator"] },
  "dropdown-menu-label": { className: "tcn-dropdown-header", aliases: ["tcn-dropdown-menu-label"] },
  "sheet-content": { className: "tcn-offcanvas", aliases: ["tcn-sheet-content"] },
  "sheet-header": { className: "tcn-offcanvas-header", aliases: ["tcn-sheet-header"] },
  "sheet-title": { className: "tcn-offcanvas-title", aliases: ["tcn-sheet-title"] },
  "sheet-overlay": { className: "tcn-offcanvas-backdrop", aliases: ["tcn-sheet-overlay"] },
  "popover-content": { className: "tcn-popover", aliases: ["tcn-popover-content"] },
  "tooltip-content": { className: "tcn-tooltip", aliases: ["tcn-tooltip-content"] },

  // Feedback & display
  "progress-indicator": { className: "tcn-progress-bar", aliases: ["tcn-progress-indicator"] },
  spinner: { className: "tcn-spinner", aliases: ["tcn-spinner-border"] },
  "carousel-content": { className: "tcn-carousel-inner", aliases: ["tcn-carousel-content"] },
  "carousel-previous": { className: "tcn-carousel-control-prev", aliases: ["tcn-carousel-previous"] },
  "carousel-next": { className: "tcn-carousel-control-next", aliases: ["tcn-carousel-next"] },
  "button-group": { className: "tcn-btn-group", aliases: ["tcn-button-group"] },
  "toast-title": { className: "tcn-toast-header", aliases: ["tcn-toast-title"] },
  "toast-description": { className: "tcn-toast-body", aliases: ["tcn-toast-description"] },
};

function toKebabCase(input: string): string {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function toTitleCase(kebab: string): string {
  return kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function cvaVarNameToBaseSlug(varName: string): string {
  const stripped = varName.replace(/(Variants|Style|Styles)$/, "");
  return toKebabCase(stripped);
}

function collectExistingSelectors(mapping: MappingConfig): Set<string> {
  const used = new Set<string>();
  const addRule = (rule: ClassRuleMapping | undefined): void => {
    if (!rule) return;
    used.add(rule.className);
    for (const alias of rule.aliases ?? []) {
      used.add(alias);
    }
  };

  for (const comp of Object.values(mapping.components)) {
    for (const cvaMap of Object.values(comp.cva ?? {})) {
      addRule(cvaMap.base);
      for (const group of Object.values(cvaMap.variants ?? {})) {
        for (const opt of Object.values(group)) {
          addRule(opt);
        }
      }
    }
    for (const slot of Object.values(comp.slots ?? {})) {
      addRule(slot);
    }
    for (const mod of Object.values(comp.modifiers ?? {})) {
      addRule(mod);
    }
  }

  return used;
}

/** Class names that got a number because the preferred name was taken. */
const numberedNames: string[] = [];

function allocateRule(
  used: Set<string>,
  preferredClass: string,
  preferredAliases: string[] = []
): ClassRuleMapping {
  let className = preferredClass;
  let suffix = 2;
  while (used.has(className)) {
    className = `${preferredClass}-${suffix++}`;
  }
  if (/-\d+(-|$)/.test(className)) {
    numberedNames.push(className);
  }
  used.add(className);

  const aliases: string[] = [];
  for (const alias of preferredAliases) {
    if (alias !== className && !used.has(alias)) {
      used.add(alias);
      aliases.push(alias);
    }
  }

  // No hash yet: the transformer writes one per style on its next run.
  return aliases.length > 0
    ? { className, aliases, hashes: {} }
    : { className, hashes: {} };
}

/**
 * "command-input" + "input-group" -> "command-input-group": the words the
 * owner ends with and the tag starts with are written once.
 */
function joinWithoutOverlap(owner: string, tag: string): string {
  const ownerParts = owner.split("-");
  const tagParts = tag.split("-");
  for (let size = Math.min(ownerParts.length, tagParts.length); size > 0; size--) {
    if (ownerParts.slice(-size).join("-") === tagParts.slice(0, size).join("-")) {
      return [...ownerParts, ...tagParts.slice(size)].join("-");
    }
  }
  return `${owner}-${tag}`;
}

/** Class name a slot would get if nothing else had taken it. */
function preferredSlotClass(prefix: string, slotName: string): string {
  const separatorIdx = slotName.indexOf(PASSED_CLASS_SEPARATOR);
  if (separatorIdx === -1) return `${prefix}-${slotName}`;
  // A class string passed to another component: "command-input>input-group".
  return `${prefix}-${joinWithoutOverlap(
    slotName.slice(0, separatorIdx),
    slotName.slice(separatorIdx + 1)
  )}`;
}

function buildSlotRule(
  prefix: string,
  slotKey: string,
  used: Set<string>
): ClassRuleMapping {
  // Handle duplicate occurrence suffix like "sidebar#2"
  const hashIdx = slotKey.indexOf("#");
  if (hashIdx !== -1) {
    const base = slotKey.slice(0, hashIdx);
    const num = slotKey.slice(hashIdx + 1);
    return allocateRule(used, `${preferredSlotClass(prefix, base)}-${num}`);
  }

  const curated = BOOTSTRAP_SLOT_MAP[slotKey];
  if (curated) {
    return allocateRule(used, curated.className, curated.aliases ?? []);
  }

  return allocateRule(used, preferredSlotClass(prefix, slotKey));
}

function inferModifierSuffixes(conditionText: string): [string, string] {
  if (conditionText.includes('"horizontal"')) {
    return ["horizontal", "vertical"];
  }
  if (conditionText.includes('"floating"') || conditionText.includes('"inset"')) {
    return ["floating", "default"];
  }
  return ["on", "off"];
}

/** `--style rhea` or `--style nova,rhea`. Without it, every style of mapping.json. */
function requestedStyles(argv: string[]): string[] | undefined {
  const index = argv.indexOf("--style");
  return index === -1 ? undefined : argv[index + 1]?.split(",").filter(Boolean);
}

async function main(): Promise<void> {
  const mappingPath = path.join(REPO_ROOT, "mapping.json");
  const mapping = JSON.parse(await readFile(mappingPath, "utf8")) as MappingConfig;
  const prefix = mapping.prefix;
  const styles = selectStyles(resolveStyles(mapping.upstream), requestedStyles(process.argv.slice(2)));

  const usedSelectors = collectExistingSelectors(mapping);
  const project = new Project({ useInMemoryFileSystem: true });

  let addedComponents = 0;
  let addedRules = 0;
  const hooks = new Set<string>(mapping.hooks ?? []);

  // A class name belongs to a component part, not to a style. Every style is
  // read, and a part that only one of them has gets its name here like any other.
  for (const style of styles) {
    const cacheDir = path.join(REPO_ROOT, "upstream-cache", style.upstream);
    const manifest = JSON.parse(
      await readFile(path.join(cacheDir, "_manifest.json"), "utf8")
    ) as { components: string[]; hooks: string[] };
    for (const hook of manifest.hooks) hooks.add(hook);

    for (const name of manifest.components) {
      const item = JSON.parse(
        await readFile(path.join(cacheDir, `${name}.json`), "utf8")
      ) as UpstreamRegistryItem;
      const tsxFile = item.files.find((f) => f.path.endsWith(".tsx"));
      if (!tsxFile) continue;

      const sourceFile = project.createSourceFile(`${name}.tsx`, tsxFile.content, {
        overwrite: true,
      });

      let compMapping: ComponentMapping | undefined = mapping.components[name];
      if (!compMapping) {
        compMapping = {
          title: toTitleCase(name),
          description: `Base UI ${toTitleCase(name).toLowerCase()} component styled with concise .${prefix}-* classes.`,
          slots: {},
        };
        mapping.components[name] = compMapping;
        addedComponents++;
      }

      // 1. Discover cva() declarations
      const cvaDecls = findCvaDeclarations(sourceFile);
      if (cvaDecls.length > 0 && !compMapping.cva) {
        compMapping.cva = {};
      }

      for (const cvaDecl of cvaDecls) {
        const existingCva: CvaMapping | undefined = compMapping.cva![cvaDecl.varName];
        const baseSlug = cvaVarNameToBaseSlug(cvaDecl.varName);

        let cvaMap = existingCva;
        if (!cvaMap) {
          const baseRule = buildSlotRule(prefix, baseSlug, usedSelectors);
          cvaMap = { base: baseRule };
          compMapping.cva![cvaDecl.varName] = cvaMap;
          addedRules++;
        }

        const baseClass = cvaMap.base.className;

        if (cvaDecl.variantGroups.length > 0 && !cvaMap.variants) {
          cvaMap.variants = {};
        }

        for (const group of cvaDecl.variantGroups) {
          if (!cvaMap.variants![group.groupKey]) {
            cvaMap.variants![group.groupKey] = {};
          }

          for (const opt of group.options) {
            if (opt.literalValue === null) continue;
            const { utilityTokens } = splitMarkerAndUtilityTokens(opt.literalValue);
            if (utilityTokens.length === 0) continue;

            if (cvaMap.variants![group.groupKey][opt.optionKey]) continue;

            // size="default" is named "md": "default" belongs to variant="default",
            // and the two would collide (.tcn-toggle-default twice).
            const optSlug =
              group.groupKey === "size" && opt.optionKey === "default"
                ? "md"
                : toKebabCase(opt.optionKey);
            const groupSlug = toKebabCase(group.groupKey);
            const preferred =
              group.groupKey === "variant" || group.groupKey === "size"
                ? `${baseClass}-${optSlug}`
                : `${baseClass}-${groupSlug}-${optSlug}`;

            const aliases: string[] = [];
            if (opt.optionKey === "destructive") {
              aliases.push(`${baseClass}-danger`);
            }

            cvaMap.variants![group.groupKey][opt.optionKey] = allocateRule(
              usedSelectors,
              preferred,
              aliases
            );
            addedRules++;
          }
        }
      }

      // 2. Discover styled data-slot & useRender targets
      const slotTargets = findSlotClassTargets(sourceFile);
      for (const target of slotTargets) {
        if (target.kind === "jsx-string" && target.stringNode) {
          const raw = getStringLiteralValue(target.stringNode);
          if (raw === null) continue;
          const { utilityTokens } = splitMarkerAndUtilityTokens(raw);
          if (utilityTokens.length === 0) continue;

          if (!compMapping.slots[target.slotKey]) {
            compMapping.slots[target.slotKey] = buildSlotRule(
              prefix,
              target.slotKey,
              usedSelectors
            );
            addedRules++;
          }
          continue;
        }

        if (target.kind === "cn-call" && target.cnCall) {
          const args = target.cnCall.getArguments();
          const staticValues: string[] = [];

          for (const arg of args) {
            const lit = getStringLiteralValue(Node.isExpression(arg) ? arg : undefined);
            if (lit !== null) {
              staticValues.push(lit);
              continue;
            }

            // Auto-map `cond && "classes"` modifiers
            if (Node.isBinaryExpression(arg) && arg.getOperatorToken().getText() === "&&") {
              const rightValue = getStringLiteralValue(arg.getRight());
              if (rightValue !== null && splitMarkerAndUtilityTokens(rightValue).utilityTokens.length > 0) {
                const condKey = normalizeConditionKey(arg.getLeft());
                const modKey = `${target.slotKey}:${condKey}`;
                if (!compMapping.modifiers) {
                  compMapping.modifiers = {};
                }
                if (!compMapping.modifiers[modKey]) {
                  const baseClass =
                    compMapping.slots[target.slotKey]?.className ??
                    preferredSlotClass(prefix, target.baseSlot);
                  const condSlug = toKebabCase(condKey);
                  compMapping.modifiers[modKey] = allocateRule(
                    usedSelectors,
                    `${baseClass}-${condSlug}`
                  );
                  addedRules++;
                }
              }
              continue;
            }

            // Auto-map ternary modifiers (cond ? "a" : "b")
            if (isStringTernary(arg)) {
              const condKey = normalizeConditionKey(arg.getCondition());
              const [trueSuffix, falseSuffix] = inferModifierSuffixes(condKey);
              const trueKey = `${target.slotKey}?true:${condKey}`;
              const falseKey = `${target.slotKey}?false:${condKey}`;
              const trueRaw = getStringLiteralValue(arg.getWhenTrue())!;
              const falseRaw = getStringLiteralValue(arg.getWhenFalse())!;

              if (!compMapping.modifiers) {
                compMapping.modifiers = {};
              }

              const baseClass =
                compMapping.slots[target.slotKey]?.className ??
                preferredSlotClass(prefix, target.baseSlot);

              if (
                splitMarkerAndUtilityTokens(trueRaw).utilityTokens.length > 0 &&
                !compMapping.modifiers[trueKey]
              ) {
                compMapping.modifiers[trueKey] = allocateRule(
                  usedSelectors,
                  `${baseClass}-${trueSuffix}`
                );
                addedRules++;
              }
              if (
                splitMarkerAndUtilityTokens(falseRaw).utilityTokens.length > 0 &&
                !compMapping.modifiers[falseKey]
              ) {
                compMapping.modifiers[falseKey] = allocateRule(
                  usedSelectors,
                  `${baseClass}-${falseSuffix}`
                );
                addedRules++;
              }
            }
          }

          if (staticValues.length > 0) {
            const merged = staticValues.join(" ");
            const { utilityTokens } = splitMarkerAndUtilityTokens(merged);
            if (utilityTokens.length > 0 && !compMapping.slots[target.slotKey]) {
              compMapping.slots[target.slotKey] = buildSlotRule(
                prefix,
                target.slotKey,
                usedSelectors
              );
              addedRules++;
            }
          }
        }
      }
    }
  }

  // Record auxiliary hooks in mapping.json
  mapping.hooks = [...hooks].sort();

  await writeFile(mappingPath, `${JSON.stringify(mapping, null, 2)}\n`, "utf8");
  console.log(
    `Updated mapping.json: +${addedComponents} component(s), +${addedRules} rule(s). Total components: ${Object.keys(mapping.components).length}.`
  );

  if (numberedNames.length > 0) {
    console.error(
      `\n${numberedNames.length} new class name(s) ended in a number because the preferred name was taken:\n  - ${numberedNames.join("\n  - ")}\nGive each one a descriptive name in mapping.json (for example .tcn-sidebar-mobile instead of .tcn-sidebar-2). The transformer refuses numbered names.`
    );
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
