/**
 * Tidycn publishes one set of components per upstream style (Nova, Rhea, Vega).
 *
 * The class names are the same in every style: mapping.json holds each name
 * once. Only the utilities behind a name differ, so mapping.json stores one
 * hash per style and every style gets its own generated files.
 *
 * The default style keeps the item names and folders Tidycn had when it
 * published one style ("button", registry/ui). Every other style is published
 * next to it under its own name ("rhea/button", registry/rhea/ui).
 */
import type {
  ClassRuleMapping,
  ComponentMapping,
  CvaMapping,
  MappingConfig,
} from "./types.js";

/** A class rule as mapping.json stores it: one hash of the upstream utilities per style. */
export interface StoredClassRule {
  className: string;
  aliases?: string[];
  hashes: Record<string, string>;
}

export interface StoredCvaMapping {
  base: StoredClassRule;
  variants?: Record<string, Record<string, StoredClassRule>>;
  emitAfterSlots?: boolean;
}

export interface StoredComponentMapping {
  title: string;
  description: string;
  cva?: Record<string, StoredCvaMapping>;
  slots: Record<string, StoredClassRule>;
  modifiers?: Record<string, StoredClassRule>;
}

export interface UpstreamStyles {
  base: "base";
  registryBaseUrl: string;
  /** The style published under the plain item names. Must be a key of `styles`. */
  defaultStyle: string;
  /** Tidycn's name for a style -> the upstream style it is generated from. */
  styles: Record<string, string>;
}

export interface StoredMappingConfig {
  $schema?: string;
  upstream: UpstreamStyles;
  prefix: string;
  registry: { name: string; homepage: string };
  hooks?: string[];
  components: Record<string, StoredComponentMapping>;
}

/** One upstream style and where its generated files go. Paths are relative to the repository root. */
export interface StyleTarget {
  /** The name users see: "nova", "rhea". */
  name: string;
  /** The upstream shadcn/ui style it is generated from: "base-nova", "base-rhea". */
  upstream: string;
  isDefault: boolean;
  /** Put in front of every registry item name of this style: "" or "rhea/". */
  itemPrefix: string;
  /** Holds ui/ and styles/. */
  registryDir: string;
  /** Holds classes.json, CLASSES.md, upstream-snapshot.json and compare-report.json. "" is the repository root. */
  reportDir: string;
  /** The playground's copy of the upstream components. */
  playgroundUpstreamDir: string;
}

export interface DependencyContext {
  repo: string;
  version: string;
  style: StyleTarget;
  componentNames: ReadonlySet<string>;
  sharedItemNames: ReadonlySet<string>;
}

// A style's files live in registry/<name>, next to the default style's
// registry/ui, registry/styles, registry/hooks and registry/lib.
const RESERVED_STYLE_NAMES = new Set(["ui", "styles", "hooks", "lib"]);
const STYLE_NAME = /^[a-z][a-z0-9-]*$/;

export function resolveStyles(upstream: UpstreamStyles): StyleTarget[] {
  const names = Object.keys(upstream.styles);
  for (const name of names) {
    if (!STYLE_NAME.test(name) || RESERVED_STYLE_NAMES.has(name)) {
      throw new Error(
        `mapping.json: style name "${name}" must be lowercase letters, digits and dashes, and not one of ${[...RESERVED_STYLE_NAMES].join(", ")}`
      );
    }
  }
  if (!names.includes(upstream.defaultStyle)) {
    throw new Error(
      `mapping.json: defaultStyle "${upstream.defaultStyle}" is not one of the styles (${names.join(", ")})`
    );
  }

  const toTarget = (name: string): StyleTarget => {
    const isDefault = name === upstream.defaultStyle;
    return {
      name,
      upstream: upstream.styles[name],
      isDefault,
      itemPrefix: isDefault ? "" : `${name}/`,
      registryDir: isDefault ? "registry" : `registry/${name}`,
      reportDir: isDefault ? "" : `registry/${name}`,
      playgroundUpstreamDir: isDefault
        ? "apps/playground/src/upstream"
        : `apps/playground/src/upstream-${name}`,
    };
  };

  return [
    toTarget(upstream.defaultStyle),
    ...names.filter((name) => name !== upstream.defaultStyle).map(toTarget),
  ];
}

/** Every style, or the ones asked for by Tidycn name ("rhea") or upstream name ("base-rhea"). */
export function selectStyles(styles: StyleTarget[], requested: string[] | undefined): StyleTarget[] {
  if (!requested || requested.length === 0) return styles;
  return requested.map((name) => {
    const style = styles.find((entry) => entry.name === name || entry.upstream === name);
    if (!style) {
      throw new Error(
        `Unknown style "${name}". mapping.json has: ${styles.map((entry) => entry.name).join(", ")}`
      );
    }
    return style;
  });
}

/** Calls `visit` with each stored rule and the working rule at the same place. */
function forEachRulePair(
  stored: Record<string, StoredComponentMapping>,
  working: Record<string, ComponentMapping>,
  visit: (storedRule: StoredClassRule, workingRule: ClassRuleMapping) => void
): void {
  for (const [componentName, storedComponent] of Object.entries(stored)) {
    const workingComponent = working[componentName];
    if (!workingComponent) continue;

    for (const [cvaName, storedCva] of Object.entries(storedComponent.cva ?? {})) {
      const workingCva = workingComponent.cva?.[cvaName];
      if (!workingCva) continue;
      visit(storedCva.base, workingCva.base);
      for (const [group, options] of Object.entries(storedCva.variants ?? {})) {
        for (const [option, storedRule] of Object.entries(options)) {
          const workingRule = workingCva.variants?.[group]?.[option];
          if (workingRule) visit(storedRule, workingRule);
        }
      }
    }
    for (const [key, storedRule] of Object.entries(storedComponent.slots)) {
      const workingRule = workingComponent.slots[key];
      if (workingRule) visit(storedRule, workingRule);
    }
    for (const [key, storedRule] of Object.entries(storedComponent.modifiers ?? {})) {
      const workingRule = workingComponent.modifiers?.[key];
      if (workingRule) visit(storedRule, workingRule);
    }
  }
}

/**
 * The mapping as the transformer works with it for one style: every rule
 * carries that style's hash ("" when the style has none yet, which the
 * transformer reads as new, not as drifted). A copy: changing it leaves the
 * stored mapping alone until storeStyleHashes.
 */
export function mappingForStyle(stored: StoredMappingConfig, style: StyleTarget): MappingConfig {
  const rule = (storedRule: StoredClassRule): ClassRuleMapping => ({
    className: storedRule.className,
    ...(storedRule.aliases ? { aliases: [...storedRule.aliases] } : {}),
    hash: storedRule.hashes[style.name] ?? "",
  });
  const rules = (entries: Record<string, StoredClassRule>): Record<string, ClassRuleMapping> =>
    Object.fromEntries(Object.entries(entries).map(([key, value]) => [key, rule(value)]));
  const cva = (storedCva: StoredCvaMapping): CvaMapping => ({
    base: rule(storedCva.base),
    ...(storedCva.variants
      ? {
          variants: Object.fromEntries(
            Object.entries(storedCva.variants).map(([group, options]) => [group, rules(options)])
          ),
        }
      : {}),
    ...(storedCva.emitAfterSlots !== undefined ? { emitAfterSlots: storedCva.emitAfterSlots } : {}),
  });

  return {
    ...(stored.$schema ? { $schema: stored.$schema } : {}),
    upstream: {
      base: stored.upstream.base,
      style: style.upstream,
      registryBaseUrl: stored.upstream.registryBaseUrl,
    },
    prefix: stored.prefix,
    registry: { ...stored.registry },
    ...(stored.hooks ? { hooks: [...stored.hooks] } : {}),
    components: Object.fromEntries(
      Object.entries(stored.components).map(([name, component]) => [
        name,
        {
          title: component.title,
          description: component.description,
          ...(component.cva
            ? {
                cva: Object.fromEntries(
                  Object.entries(component.cva).map(([cvaName, value]) => [cvaName, cva(value)])
                ),
              }
            : {}),
          slots: rules(component.slots),
          ...(component.modifiers ? { modifiers: rules(component.modifiers) } : {}),
        },
      ])
    ),
  };
}

/**
 * Writes the hashes the transformer left in `working` back as the hashes of
 * `style`. A rule the style did not use (an empty hash) is left as it was.
 */
export function storeStyleHashes(
  stored: StoredMappingConfig,
  working: MappingConfig,
  style: StyleTarget
): void {
  const order = resolveStyles(stored.upstream).map((entry) => entry.name);
  forEachRulePair(stored.components, working.components, (storedRule, workingRule) => {
    if (!workingRule.hash) return;
    const hashes = { ...storedRule.hashes, [style.name]: workingRule.hash };
    // Written in the order of the styles, so a run never reshuffles mapping.json.
    storedRule.hashes = Object.fromEntries(
      [...order, ...Object.keys(hashes).filter((name) => !order.includes(name))]
        .filter((name) => name in hashes)
        .map((name) => [name, hashes[name]])
    );
  });
}

/**
 * Upstream lists dependencies by bare name ("button"), which the shadcn CLI
 * resolves against upstream shadcn/ui, not this registry. A dependency this
 * registry publishes is pointed at its own GitHub address instead, in the same
 * style and release ("owner/repo/rhea/button#v1.2.3"), so installing a Tidycn
 * component never pulls in the upstream version or the other style's.
 */
export function registryDependencyAddress(dependency: string, context: DependencyContext): string {
  const { repo, version, style, componentNames, sharedItemNames } = context;
  if (componentNames.has(dependency)) return `${repo}/${style.itemPrefix}${dependency}#v${version}`;
  if (sharedItemNames.has(dependency)) return `${repo}/${dependency}#v${version}`;
  return dependency;
}
