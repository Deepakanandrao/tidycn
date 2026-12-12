import { PASSED_CLASS_SEPARATOR } from "./ast-helpers.js";
import { tokenizeClassString } from "./tokens.js";
import type { ComponentTransformResult, ExtractedCssRule, MappingConfig } from "./types.js";

export type ClassKind = "base" | "variant" | "slot" | "modifier";

export interface ClassDocEntry {
  component: string;
  componentTitle: string;
  className: string;
  aliases: string[];
  kind: ClassKind;
  target: string;
  meaning: string;
  utilities: string;
  utilityCount: number;
  /** Utilities left out when one of the listed classes is also on the element. */
  conditionalUtilities?: Array<{ utilities: string; unlessClasses: string[] }>;
}

export interface ClassCatalog {
  style: string;
  prefix: string;
  totalComponents: number;
  totalClasses: number;
  totalAliases: number;
  classes: ClassDocEntry[];
}

const VARIANT_VALUE_MEANINGS: Record<string, string> = {
  default: "Default primary visual style",
  primary: "Primary emphasized action style",
  secondary: "Secondary subtle surface style",
  destructive: "Destructive or danger action style",
  outline: "Bordered outline style with transparent or neutral background",
  ghost: "Borderless low-emphasis style that highlights on hover",
  link: "Inline text link style with underline on hover",
  line: "Minimal bottom-border underline indicator style",
  muted: "Muted background surface variant",
  icon: "Square icon-only sizing",
  xs: "Extra-small compact size",
  sm: "Small compact size",
  md: "Default medium size",
  lg: "Large prominent size",
  "icon-xs": "Extra-small square icon-only size",
  "icon-sm": "Small square icon-only size",
  "icon-lg": "Large square icon-only size",
  horizontal: "Horizontal row layout orientation",
  vertical: "Vertical column layout orientation",
  floating: "Floating elevated container style",
  inset: "Inset recessed container style",
  sidebar: "Standard docked sidebar style",
  "inline-start": "Addon positioned at the inline start (left in LTR)",
  "inline-end": "Addon positioned at the inline end (right in LTR)",
  "block-start": "Addon positioned at the block start (top)",
  "block-end": "Addon positioned at the block end (bottom)",
  top: "Anchored to the top edge",
  bottom: "Anchored to the bottom edge",
  left: "Anchored to the left edge",
  right: "Anchored to the right edge",
  sent: "Outgoing user-sent message alignment and surface",
  received: "Incoming received message alignment and surface",
  user: "User-authored message layout",
  assistant: "Assistant-authored message layout",
  compact: "Compact dense spacing style",
};

const SLOT_PART_MEANINGS: Record<string, string> = {
  header: "Top header section",
  footer: "Bottom footer section",
  title: "Primary heading text",
  heading: "Primary heading text",
  description: "Secondary descriptive text",
  content: "Main body content container",
  body: "Main body content area",
  action: "Action button or control slot",
  actions: "Action buttons container",
  trigger: "Interactive element that toggles or opens the component",
  close: "Close button control",
  overlay: "Full-screen dimmed backdrop overlay behind floating panels",
  backdrop: "Full-screen dimmed backdrop overlay",
  portal: "Portal container",
  item: "Individual selectable or repeatable item",
  list: "List container holding items or triggers",
  group: "Logical grouping container for related items",
  label: "Descriptive text label",
  separator: "Visual divider line between sections or items",
  divider: "Visual divider line",
  indicator: "Visual status or active-state indicator",
  icon: "Icon element slot",
  media: "Media, image, or icon wrapper",
  avatar: "User avatar image or fallback badge",
  fallback: "Fallback content shown when media is unavailable",
  badge: "Compact status or count badge",
  input: "Editable text input field",
  control: "Form input or interactive control",
  track: "Background rail track",
  range: "Active filled range bar inside the track",
  thumb: "Draggable handle knob",
  viewport: "Scrollable or clipped viewport region",
  scrollbar: "Custom scrollbar track",
  previous: "Previous navigation control button",
  next: "Next navigation control button",
  link: "Navigable hyperlink item",
  page: "Current active breadcrumb page item",
  ellipsis: "Overflow ellipsis indicator",
  shortcut: "Keyboard shortcut hint label",
  empty: "Empty-state fallback container",
  error: "Validation error message text",
  legend: "Fieldset legend heading",
  rail: "Interactive resize or toggle rail edge",
  inset: "Main content area inset beside the sidebar",
  menu: "Navigation menu list container",
  "menu-item": "Single menu row wrapper",
  "menu-button": "Interactive menu item button",
  "menu-action": "Secondary hover or inline action on a menu item",
  "menu-badge": "Counter or status badge on a menu item",
  "menu-skeleton": "Loading skeleton placeholder for a menu row",
  "menu-sub": "Nested submenu list",
  "menu-sub-item": "Nested submenu row",
  "menu-sub-button": "Nested submenu interactive button",
  wrapper: "Layout wrapper container",
  container: "Outer layout container",
  gap: "Layout spacer reserving width",
  slot: "Individual character or digit slot box",
  chip: "Removable selected token chip",
  chips: "Container holding selected token chips",
  "chips-input": "Inline text input beside selected chips",
  line: "Single code or trace line",
  "copy-button": "Clipboard copy button",
  reactions: "Emoji or reaction bar",
  "swipe-handle": "Touch drag handle bar",
  cancel: "Cancel action button",
  submit: "Submit action button",
  skip: "Skip step action button",
  choice: "Selectable answer option card",
  choices: "Container holding selectable answer options",
  progress: "Progress indicator bar",
  caption: "Table caption text",
  head: "Table header cell",
  cell: "Table body data cell",
  row: "Table horizontal row",
  handle: "Resizable split-pane drag handle",
  panel: "Resizable pane or collapsible panel",
};

function humanizeSlug(slug: string): string {
  return slug
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toPascalCase(kebab: string): string {
  return kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function buildRuleDoc(
  component: string,
  componentTitle: string,
  rule: ExtractedCssRule
): ClassDocEntry {
  const [primarySel, ...aliasSels] = rule.selectors;
  const className = primarySel.replace(/^\./, "");
  const aliases = aliasSels.map((s) => s.replace(/^\./, ""));
  const utilityCount = tokenizeClassString(rule.utilities).length;
  const source = rule.sourceKey;

  let kind: ClassKind = "slot";
  let target = source;
  let meaning = "";

  // 1. CVA base rule: cva.<varName>.base
  const cvaBaseMatch = source.match(/^cva\.([^.]+)\.base$/);
  if (cvaBaseMatch) {
    const varName = cvaBaseMatch[1];
    kind = "base";
    target = `${varName} (base)`;
    meaning = `Base structural and interactive styles for ${componentTitle}.`;
  }

  // 2. CVA variant rule: cva.<varName>.variants.<group>.<option>
  const cvaVariantMatch = source.match(/^cva\.([^.]+)\.variants\.([^.]+)\.(.+)$/);
  if (cvaVariantMatch) {
    const [, varName, group, option] = cvaVariantMatch;
    kind = "variant";
    target = `${varName} (${group}="${option}")`;
    const known = VARIANT_VALUE_MEANINGS[option];
    if (known) {
      meaning = `${known} for ${componentTitle} (${group}="${option}").`;
    } else {
      meaning = `${humanizeSlug(group)} "${option}" style for ${componentTitle}.`;
    }
  }

  // 3. Slot rule: slot.<slotKey>
  const slotMatch = source.match(/^slot\.(.+)$/);
  if (slotMatch) {
    const slotKey = slotMatch[1];
    kind = "slot";
    const hashIdx = slotKey.indexOf("#");
    const rawSlot = hashIdx === -1 ? slotKey : slotKey.slice(0, hashIdx);
    const occurrence = hashIdx === -1 ? null : slotKey.slice(hashIdx + 1);
    target = occurrence
      ? `data-slot="${rawSlot}" (#${occurrence})`
      : `data-slot="${rawSlot}"`;

    const passedIdx = rawSlot.indexOf(PASSED_CLASS_SEPARATOR);
    if (passedIdx !== -1) {
      // A class string one component passes to another: "command-input>input-group".
      const owner = toPascalCase(rawSlot.slice(0, passedIdx));
      const receiver = rawSlot.slice(passedIdx + 1);
      target = `<${toPascalCase(receiver)}> in ${owner}`;
      meaning = `Styles that ${owner} adds to the ${humanizeSlug(receiver)} it renders.`;
    } else if (rawSlot === component) {
      meaning = occurrence
        ? `Alternate variant #${occurrence} root container for ${componentTitle}.`
        : `Root container styles for ${componentTitle}.`;
    } else {
      const partSuffix = rawSlot.startsWith(`${component}-`)
        ? rawSlot.slice(component.length + 1)
        : rawSlot;
      const knownPart =
        SLOT_PART_MEANINGS[partSuffix] ??
        SLOT_PART_MEANINGS[partSuffix.split("-").pop() ?? ""];

      if (knownPart) {
        meaning = occurrence
          ? `${knownPart} (variant #${occurrence}) of ${componentTitle}.`
          : `${knownPart} of ${componentTitle}.`;
      } else {
        meaning = occurrence
          ? `Styles the ${humanizeSlug(partSuffix)} element (#${occurrence}) in ${componentTitle}.`
          : `Styles the ${humanizeSlug(partSuffix)} element in ${componentTitle}.`;
      }
    }
  }

  // 4. Modifier rule: modifier.<slotKey>?true:<cond> | modifier.<slotKey>?false:<cond> | modifier.<slotKey>:<cond>
  const modMatch = source.match(/^modifier\.(.+)$/);
  if (modMatch) {
    const modSpec = modMatch[1];
    kind = "modifier";
    const ternaryMatch = modSpec.match(/^([^?]+)\?(true|false):(.+)$/);
    if (ternaryMatch) {
      const [, slotKey, branch, cond] = ternaryMatch;
      target = `data-slot="${slotKey}" (${branch === "true" ? cond : `!(${cond})`})`;
      meaning =
        branch === "true"
          ? `Conditional modifier for ${componentTitle} ${humanizeSlug(slotKey)} when ${cond}.`
          : `Conditional fallback modifier for ${componentTitle} ${humanizeSlug(slotKey)} when ${cond} is false.`;
    } else {
      const colonIdx = modSpec.indexOf(":");
      const slotKey = colonIdx === -1 ? modSpec : modSpec.slice(0, colonIdx);
      const cond = colonIdx === -1 ? "" : modSpec.slice(colonIdx + 1);
      target = `data-slot="${slotKey}" (${cond})`;
      meaning = `Conditional modifier for ${componentTitle} ${humanizeSlug(slotKey)} when ${cond} is truthy.`;
    }
  }

  return {
    component,
    componentTitle,
    className,
    aliases,
    kind,
    target,
    meaning,
    utilities: rule.utilities,
    utilityCount,
    ...(rule.guards?.length
      ? {
          conditionalUtilities: rule.guards.map((guard) => ({
            utilities: guard.utilities,
            unlessClasses: guard.unless.map((selector) => selector.replace(/^\./, "")),
          })),
        }
      : {}),
  };
}

export function buildClassCatalog(
  mapping: MappingConfig,
  results: ComponentTransformResult[]
): ClassCatalog {
  const classes: ClassDocEntry[] = [];
  let totalAliases = 0;

  for (const result of results) {
    const meta = mapping.components[result.name];
    for (const rule of result.rules) {
      const entry = buildRuleDoc(result.name, meta.title, rule);
      totalAliases += entry.aliases.length;
      classes.push(entry);
    }
  }

  return {
    style: mapping.upstream.style,
    prefix: mapping.prefix,
    totalComponents: results.length,
    totalClasses: classes.length,
    totalAliases,
    classes,
  };
}

function escapeMdCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

export function renderClassesMarkdown(
  mapping: MappingConfig,
  catalog: ClassCatalog,
  style: { itemPrefix: string; registryDir: string } = { itemPrefix: "", registryDir: "registry" }
): string {
  const lines: string[] = [
    "# Tidycn Class Reference",
    "",
    `Auto-generated reference of all **${catalog.totalClasses}** \`.${catalog.prefix}-*\` component classes and **${catalog.totalAliases}** Bootstrap/shadcn aliases across **${catalog.totalComponents}** Base UI components (upstream style: \`${catalog.style}\`).`,
    "",
    "All classes are defined inside Tailwind CSS v4 `@layer components` so any utility class passed in `className` overrides them without `!important`.",
    "",
    "## Naming Grammar",
    "",
    "| Pattern | Example | Purpose |",
    "| --- | --- | --- |",
    "| `.tcn-<component>` | `.tcn-btn`, `.tcn-card`, `.tcn-slider` | Root component or CVA base class |",
    "| `.tcn-<component>-<part>` | `.tcn-card-header`, `.tcn-modal-content`, `.tcn-slider-thumb` | Sub-element mapped from `data-slot` |",
    "| `.tcn-<component>-<variant>` | `.tcn-btn-destructive`, `.tcn-btn-sm`, `.tcn-alert-danger` | Variant, size, or conditional state modifier |",
    "",
    "## Components Index",
    "",
  ];

  const byComponent = new Map<string, ClassDocEntry[]>();
  for (const entry of catalog.classes) {
    const list = byComponent.get(entry.component) ?? [];
    list.push(entry);
    byComponent.set(entry.component, list);
  }

  const sortedComponents = Object.keys(mapping.components).sort();

  const indexLinks = sortedComponents
    .filter((name) => (byComponent.get(name)?.length ?? 0) > 0)
    .map((name) => `[${mapping.components[name].title}](#${name})`);
  lines.push(indexLinks.join(" · "));
  lines.push("");

  for (const name of sortedComponents) {
    const entries = byComponent.get(name);
    if (!entries || entries.length === 0) continue;

    const meta = mapping.components[name];
    lines.push(`## ${meta.title}`);
    lines.push("");
    lines.push(
      `Install: \`npx shadcn@latest add Deepakanandrao/tidycn/${style.itemPrefix}${name}\` · CSS: \`${style.registryDir}/styles/${name}.css\``
    );
    lines.push("");
    lines.push("| Class | Aliases | Type | Upstream Target | Meaning | Utilities |");
    lines.push("| --- | --- | --- | --- | --- | --- |");

    for (const entry of entries) {
      const classCell = `\`.${entry.className}\``;
      const aliasCell =
        entry.aliases.length > 0
          ? entry.aliases.map((a) => `\`.${a}\``).join(", ")
          : "—";
      const typeCell = `\`${entry.kind}\``;
      const targetCell = `\`${escapeMdCell(entry.target)}\``;
      const meaningCell = escapeMdCell(entry.meaning);
      const utilCell = `${entry.utilityCount} ${entry.utilityCount === 1 ? "utility" : "utilities"}`;

      lines.push(
        `| ${classCell} | ${aliasCell} | ${typeCell} | ${targetCell} | ${meaningCell} | ${utilCell} |`
      );
    }

    lines.push("");
  }

  return `${lines.join("\n")}\n`;
}
