import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  Node,
  Project,
  SyntaxKind,
  type CallExpression,
  type Expression,
  type SourceFile,
} from "ts-morph";
import {
  PASSED_CLASS_SEPARATOR,
  findCvaDeclarations,
  findSlotClassTargets,
  getStringLiteralValue,
  isStringTernary,
  normalizeConditionKey,
  setStringLiteralValue,
} from "./ast-helpers.js";
import { buildClassCatalog, renderClassesMarkdown } from "./class-docs.js";
import {
  findClassProbes,
  probeMarkersFor,
  type ClassProbe,
  type ProbedElement,
} from "./class-probes.js";
import {
  childCombinator,
  findDroppedTokens,
  findLeakedDeclarations,
  guardedRuleBlocks,
  orderByDependencies,
  withoutChildVariant,
  type ChildRule,
  type RuleGuard,
} from "./merge-guards.js";
import {
  mappingForStyle,
  registryDependencyAddress,
  resolveStyles,
  storeStyleHashes,
  type StoredMappingConfig,
  type StyleTarget,
} from "./styles.js";
import { loadDeclarations } from "./tailwind-props.js";
import {
  sha256,
  splitMarkerAndUtilityTokens,
  splitVariants,
  tokenizeClassString,
} from "./tokens.js";
import type {
  ClassRuleMapping,
  ComponentMapping,
  ComponentTransformResult,
  ExtractedCssRule,
  MappingConfig,
  SnapshotReport,
  TransformWarning,
  UpstreamRegistryItem,
} from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

const ICON_LIBRARY_PROPS = new Set([
  "lucide",
  "tabler",
  "hugeicons",
  "phosphor",
  "remixicon",
]);

function buildSelectors(rule: ClassRuleMapping): string[] {
  const names = [rule.className, ...(rule.aliases ?? [])];
  return names.map((name) => (name.startsWith(".") ? name : `.${name}`));
}

function buildReplacementString(
  markerTokens: string[],
  className: string,
  probeMarkers: string[] = []
): string {
  return [...markerTokens, className, ...probeMarkers].join(" ").trim();
}

/** What transformSlotElements knows about the element a class string sits on. */
interface SlotContext {
  prefix: string;
  probes: ClassProbe[];
  element: ProbedElement;
}

function describeSlotKey(slotKey: string): string {
  if (!slotKey.includes(PASSED_CLASS_SEPARATOR)) return `data-slot="${slotKey}"`;
  const [owner, tag] = slotKey.split(PASSED_CLASS_SEPARATOR);
  return `class passed from ${owner} to ${tag}`;
}

function recordRule(
  rules: ExtractedCssRule[],
  ruleMapping: ClassRuleMapping,
  sourceKey: string,
  utilities: string
): ExtractedCssRule | null {
  const trimmed = utilities.trim();
  if (!trimmed) return null;

  const nextHash = sha256(trimmed);
  const previousHash = ruleMapping.hash;
  const drifted = previousHash.length > 0 && previousHash !== nextHash;
  ruleMapping.hash = nextHash;

  const rule: ExtractedCssRule = {
    selectors: buildSelectors(ruleMapping),
    utilities: trimmed,
    sourceKey,
    hash: nextHash,
    previousHash,
    drifted,
  };
  rules.push(rule);
  return rule;
}

/**
 * Utilities of `earlier` that upstream's `cn()` drops when the classes of
 * `later` are on the same element after them. See applyMergeGuards.
 */
interface PendingDrop {
  component: string;
  earlier: ExtractedCssRule;
  later: ExtractedCssRule;
  tokens: string[];
}

function noteDrops(
  pending: PendingDrop[],
  component: string,
  earlier: ExtractedCssRule | null,
  later: ExtractedCssRule | null
): void {
  if (!earlier || !later) return;
  const tokens = findDroppedTokens(
    tokenizeClassString(earlier.utilities),
    tokenizeClassString(later.utilities)
  );
  if (tokens.length > 0) {
    pending.push({ component, earlier, later, tokens });
  }
}

function transformCvaCalls(
  sourceFile: SourceFile,
  componentName: string,
  componentMapping: ComponentMapping,
  rules: ExtractedCssRule[],
  warnings: TransformWarning[],
  pending: PendingDrop[]
): void {
  const cvaDecls = findCvaDeclarations(sourceFile);

  for (const decl of cvaDecls) {
    const cvaMapping = componentMapping.cva?.[decl.varName];
    if (!cvaMapping) {
      warnings.push({
        component: componentName,
        kind: "unmapped-cva",
        detail: `Unmapped cva declaration "${decl.varName}"`,
      });
      continue;
    }

    // cva() puts the base classes first, then one option per variant group in
    // declaration order. The rules are recorded in that order too, so a later
    // class wins a conflict in CSS the way it does in upstream's class list.
    let baseRule: ExtractedCssRule | null = null;
    const earlierGroupRules: ExtractedCssRule[] = [];

    if (decl.baseArg && decl.baseLiteral !== null) {
      const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(decl.baseLiteral);
      if (utilityTokens.length > 0) {
        baseRule = recordRule(
          rules,
          cvaMapping.base,
          `cva.${decl.varName}.base`,
          utilityTokens.join(" ")
        );
        setStringLiteralValue(
          decl.baseArg,
          buildReplacementString(markerTokens, cvaMapping.base.className)
        );
      }
    }

    for (const group of decl.variantGroups) {
      const groupMap = cvaMapping.variants?.[group.groupKey];
      const groupRules: ExtractedCssRule[] = [];

      for (const opt of group.options) {
        if (opt.literalValue === null) {
          warnings.push({
            component: componentName,
            kind: "dynamic-expression",
            detail: `Non-literal variant value in ${decl.varName}.variants.${group.groupKey}.${opt.optionKey}`,
          });
          continue;
        }

        const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(opt.literalValue);
        if (utilityTokens.length === 0) {
          continue;
        }

        const ruleMapping = groupMap?.[opt.optionKey];
        if (!ruleMapping) {
          warnings.push({
            component: componentName,
            kind: "unmapped-variant",
            detail: `Unmapped variant ${decl.varName}.variants.${group.groupKey}.${opt.optionKey}`,
          });
          continue;
        }

        const optionRule = recordRule(
          rules,
          ruleMapping,
          `cva.${decl.varName}.variants.${group.groupKey}.${opt.optionKey}`,
          utilityTokens.join(" ")
        );
        setStringLiteralValue(
          opt.initializer,
          buildReplacementString(markerTokens, ruleMapping.className)
        );

        if (optionRule) {
          groupRules.push(optionRule);
          noteDrops(pending, componentName, baseRule, optionRule);
          for (const earlierRule of earlierGroupRules) {
            noteDrops(pending, componentName, earlierRule, optionRule);
          }
        }
      }

      earlierGroupRules.push(...groupRules);
    }
  }
}

function transformCnCall(
  cnCall: CallExpression,
  componentName: string,
  slotKey: string,
  componentMapping: ComponentMapping,
  rules: ExtractedCssRule[],
  warnings: TransformWarning[],
  pending: PendingDrop[],
  context: SlotContext
): void {
  const args = cnCall.getArguments();
  const staticLiteralIndices: number[] = [];
  const staticLiteralValues: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (Node.isStringLiteral(arg) || Node.isNoSubstitutionTemplateLiteral(arg)) {
      staticLiteralIndices.push(i);
      staticLiteralValues.push(arg.getLiteralValue());
    }
  }

  // All static strings merge into one slot class that takes the place of the
  // first one. Rules are recorded in the order their classes end up in the
  // cn() call, so a later class wins a conflict in CSS as it does upstream.
  const firstStaticIdx = staticLiteralIndices[0] ?? -1;
  const mergedStatic = splitMarkerAndUtilityTokens(staticLiteralValues.join(" "));
  const slotMapping = componentMapping.slots[slotKey];
  let slotRule: ExtractedCssRule | null = null;
  const callRules: ExtractedCssRule[] = [];

  const recordModifier = (
    index: number,
    modRule: ClassRuleMapping,
    modKey: string,
    literal: Expression
  ): ExtractedCssRule | null => {
    const raw = getStringLiteralValue(literal)!;
    const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(raw);
    if (utilityTokens.length === 0) return null;

    const rule = recordRule(rules, modRule, `modifier.${modKey}`, utilityTokens.join(" "));
    setStringLiteralValue(literal, buildReplacementString(markerTokens, modRule.className));
    if (!rule) return null;

    // A static string written after this modifier moves in front of it when
    // the static strings merge. That only matters if it would have replaced
    // one of the modifier's utilities.
    const hoisted = staticLiteralIndices
      .filter((staticIdx) => staticIdx > index && index > firstStaticIdx)
      .map((staticIdx) => staticLiteralValues[staticLiteralIndices.indexOf(staticIdx)])
      .join(" ");
    const lost = findDroppedTokens(
      utilityTokens,
      splitMarkerAndUtilityTokens(hoisted).utilityTokens
    );
    if (lost.length > 0) {
      warnings.push({
        component: componentName,
        kind: "merge-order",
        detail: `${describeSlotKey(slotKey)}: upstream replaces ${lost.join(" ")} of ${modRule.className} with a later static class, but the generated CSS keeps it`,
      });
    }
    return rule;
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (i === firstStaticIdx && slotMapping && mergedStatic.utilityTokens.length > 0) {
      slotRule = recordRule(
        rules,
        slotMapping,
        `slot.${slotKey}`,
        mergedStatic.utilityTokens.join(" ")
      );
      if (slotRule) {
        for (const earlierRule of callRules) {
          noteDrops(pending, componentName, earlierRule, slotRule);
        }
        callRules.push(slotRule);
      }
    }

    if (Node.isStringLiteral(arg) || Node.isNoSubstitutionTemplateLiteral(arg)) {
      continue;
    }

    // Ignore plain identifier (e.g. className), a property read (defaultClassNames.day),
    // mapped cva call, or imported *Variants() call
    if (Node.isIdentifier(arg) || Node.isPropertyAccessExpression(arg)) continue;
    if (Node.isCallExpression(arg)) {
      const callee = arg.getExpression().getText();
      if (
        (componentMapping.cva && callee in componentMapping.cva) ||
        /Variants$/.test(callee)
      ) {
        continue;
      }
    }

    // Tier 2a: `cond && "classes"` modifier
    if (Node.isBinaryExpression(arg) && arg.getOperatorToken().getText() === "&&") {
      const right = arg.getRight();
      const rightValue = getStringLiteralValue(right);
      if (rightValue !== null) {
        const modKey = `${slotKey}:${normalizeConditionKey(arg.getLeft())}`;
        const modRule = componentMapping.modifiers?.[modKey];
        if (modRule) {
          const rule = recordModifier(i, modRule, modKey, right);
          if (rule) {
            for (const earlierRule of callRules) {
              noteDrops(pending, componentName, earlierRule, rule);
            }
            callRules.push(rule);
          }
          continue;
        }
      }
    }

    // Tier 2b: `cond ? "true classes" : "false classes"` modifier
    if (isStringTernary(arg)) {
      const condKey = normalizeConditionKey(arg.getCondition());
      const trueKey = `${slotKey}?true:${condKey}`;
      const falseKey = `${slotKey}?false:${condKey}`;
      const trueRule = componentMapping.modifiers?.[trueKey];
      const falseRule = componentMapping.modifiers?.[falseKey];

      if (trueRule || falseRule) {
        // The two branches are never on the element together, so they are
        // compared with the earlier rules but not with each other.
        const branchRules = [
          trueRule ? recordModifier(i, trueRule, trueKey, arg.getWhenTrue()) : null,
          falseRule ? recordModifier(i, falseRule, falseKey, arg.getWhenFalse()) : null,
        ].filter((rule): rule is ExtractedCssRule => rule !== null);
        for (const rule of branchRules) {
          for (const earlierRule of callRules) {
            noteDrops(pending, componentName, earlierRule, rule);
          }
        }
        callRules.push(...branchRules);
        continue;
      }
    }

    warnings.push({
      component: componentName,
      kind: "dynamic-expression",
      detail: `Dynamic expression in ${describeSlotKey(slotKey)}: ${arg.getText()}`,
    });
  }

  if (staticLiteralIndices.length === 0 || mergedStatic.utilityTokens.length === 0) {
    return;
  }

  if (!slotMapping) {
    warnings.push({
      component: componentName,
      kind: "unmapped-slot",
      detail: `Unmapped ${describeSlotKey(slotKey)}; run pnpm run mappings:generate`,
    });
    return;
  }

  args[firstStaticIdx].replaceWithText(
    JSON.stringify(
      buildReplacementString(
        mergedStatic.markerTokens,
        slotMapping.className,
        probeMarkersFor(context.prefix, context.element, mergedStatic.utilityTokens, context.probes)
      )
    )
  );

  for (let i = staticLiteralIndices.length - 1; i >= 1; i--) {
    cnCall.removeArgument(staticLiteralIndices[i]);
  }
}

function transformSlotElements(
  sourceFile: SourceFile,
  componentName: string,
  componentMapping: ComponentMapping,
  rules: ExtractedCssRule[],
  warnings: TransformWarning[],
  pending: PendingDrop[],
  prefix: string,
  probes: ClassProbe[]
): void {
  const targets = findSlotClassTargets(sourceFile);

  for (const target of targets) {
    const context: SlotContext = {
      prefix,
      probes,
      element: { tagName: target.tagName, dataSlot: target.dataSlot },
    };

    if (target.kind === "jsx-string" && target.stringNode) {
      const raw = getStringLiteralValue(target.stringNode);
      if (raw === null) continue;

      const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(raw);
      if (utilityTokens.length === 0) continue;

      const slotRule = componentMapping.slots[target.slotKey];
      if (!slotRule) {
        warnings.push({
          component: componentName,
          kind: "unmapped-slot",
          detail: `Unmapped ${describeSlotKey(target.slotKey)}; run pnpm run mappings:generate`,
        });
        continue;
      }

      recordRule(rules, slotRule, `slot.${target.slotKey}`, utilityTokens.join(" "));
      setStringLiteralValue(
        target.stringNode,
        buildReplacementString(
          markerTokens,
          slotRule.className,
          probeMarkersFor(prefix, context.element, utilityTokens, probes)
        )
      );
      continue;
    }

    if (target.kind === "cn-call" && target.cnCall) {
      transformCnCall(
        target.cnCall,
        componentName,
        target.slotKey,
        componentMapping,
        rules,
        warnings,
        pending,
        context
      );
    }
  }
}

/**
 * Moves the rules of cva declarations marked `emitAfterSlots` behind the slot
 * rules. Rule order is the only thing that decides between two classes of the
 * same weight, so the helper's classes win on a slot they are passed to.
 */
function moveStyleHelpersLast(rules: ExtractedCssRule[], componentMapping: ComponentMapping): void {
  const helpers = Object.entries(componentMapping.cva ?? {})
    .filter(([, cvaMapping]) => cvaMapping.emitAfterSlots)
    .map(([varName]) => `cva.${varName}.`);
  if (helpers.length === 0) return;
  const isHelperRule = (rule: ExtractedCssRule): boolean =>
    helpers.some((sourcePrefix) => rule.sourceKey.startsWith(sourcePrefix));
  const moved = rules.filter(isHelperRule);
  const kept = rules.filter((rule) => !isHelperRule(rule));
  rules.splice(0, rules.length, ...kept, ...moved);
}

/**
 * Where a rewritten file ends up decides how it imports hooks and lib files.
 * - "registry": files the shadcn CLI installs. `@/hooks/...` and `@/lib/...`
 *   are rewritten by the CLI to the project's own aliases. A relative path
 *   would break, because the project's ui and hooks folders are not siblings.
 * - "mirror": the playground's copy of upstream, where they are siblings.
 */
type ImportTarget = "registry" | "mirror";

function normalizeUpstreamImportsAndIcons(
  sourceFile: SourceFile,
  style: string,
  target: ImportTarget
): void {
  const usedLucideIcons = new Set<string>();

  for (const el of sourceFile.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)) {
    if (el.getTagNameNode().getText() !== "IconPlaceholder") continue;

    const lucideAttr = el.getAttribute("lucide");
    if (!lucideAttr || !Node.isJsxAttribute(lucideAttr)) continue;

    const init = lucideAttr.getInitializer();
    if (!init || !Node.isStringLiteral(init)) continue;

    const iconName = init.getLiteralValue();
    usedLucideIcons.add(iconName);
    el.getTagNameNode().replaceWithText(iconName);

    for (const attr of el.getAttributes()) {
      if (Node.isJsxAttribute(attr) && ICON_LIBRARY_PROPS.has(attr.getNameNode().getText())) {
        attr.remove();
      }
    }
  }

  let existingLucideImport = sourceFile.getImportDeclaration("lucide-react");

  for (const imp of sourceFile.getImportDeclarations()) {
    const spec = imp.getModuleSpecifierValue();

    if (spec === "@/app/(create)/components/icon-placeholder") {
      if (usedLucideIcons.size > 0) {
        if (existingLucideImport) {
          const existingNames = new Set(
            existingLucideImport.getNamedImports().map((n) => n.getName())
          );
          const toAdd = Array.from(usedLucideIcons)
            .filter((name) => !existingNames.has(name))
            .sort();
          if (toAdd.length > 0) {
            existingLucideImport.addNamedImports(toAdd);
          }
          imp.remove();
        } else {
          imp.setModuleSpecifier("lucide-react");
          imp.removeNamedImports();
          imp.addNamedImports(Array.from(usedLucideIcons).sort());
          existingLucideImport = imp;
        }
      } else {
        imp.remove();
      }
      continue;
    }

    const uiPrefix = `@/registry/${style}/ui/`;
    if (spec.startsWith(uiPrefix)) {
      imp.setModuleSpecifier(`./${spec.slice(uiPrefix.length)}`);
      continue;
    }

    const hooksPrefix = `@/registry/${style}/hooks/`;
    if (spec.startsWith(hooksPrefix)) {
      const name = spec.slice(hooksPrefix.length);
      imp.setModuleSpecifier(target === "registry" ? `@/hooks/${name}` : `../hooks/${name}`);
      continue;
    }

    const libPrefix = `@/registry/${style}/lib/`;
    if (spec.startsWith(libPrefix)) {
      const name = spec.slice(libPrefix.length);
      imp.setModuleSpecifier(target === "registry" ? `@/lib/${name}` : `../lib/${name}`);
    }
  }
}

function stripPackageVersion(spec: string): string {
  if (spec.startsWith("@")) {
    const slashIdx = spec.indexOf("/");
    const atIdx = spec.indexOf("@", slashIdx + 1);
    return atIdx === -1 ? spec : spec.slice(0, atIdx);
  }
  const atIdx = spec.indexOf("@");
  return atIdx === -1 ? spec : spec.slice(0, atIdx);
}

function collectExternalDependencies(
  sourceFile: SourceFile,
  upstreamDeps: string[] = []
): string[] {
  const byBaseName = new Map<string, string>();
  for (const dep of upstreamDeps) {
    byBaseName.set(stripPackageVersion(dep), dep);
  }

  for (const imp of sourceFile.getImportDeclarations()) {
    const spec = imp.getModuleSpecifierValue();
    if (spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("~/")) {
      continue;
    }
    if (spec === "react" || spec === "react-dom") {
      continue;
    }

    let pkgName: string | null = null;
    if (spec.startsWith("@")) {
      const [scope, pkg] = spec.split("/");
      if (scope && pkg) {
        pkgName = `${scope}/${pkg}`;
      }
    } else {
      const [pkg] = spec.split("/");
      if (pkg) {
        pkgName = pkg;
      }
    }

    if (pkgName && !byBaseName.has(pkgName)) {
      byBaseName.set(pkgName, pkgName);
    }
  }

  return Array.from(byBaseName.values()).sort();
}

/**
 * Upstream relies on `cn()` to drop a class when a later one replaces it.
 * Tidycn's classes are separate CSS rules, so both stay on the element and the
 * later rule wins each declaration it repeats. That gives the same result
 * unless the dropped utility sets more than its replacement does: `text-sm`
 * sets a line height, the `text-[0.8rem]` of a small button does not, and the
 * line height would stay. Such utilities get a guard, so they stop applying
 * when a class that replaces them is present.
 */
async function applyMergeGuards(
  pending: PendingDrop[],
  warnings: TransformWarning[]
): Promise<number> {
  if (pending.length === 0) return 0;

  const utilities = new Set<string>();
  for (const drop of pending) {
    for (const token of tokenizeClassString(drop.earlier.utilities)) utilities.add(token);
    for (const token of tokenizeClassString(drop.later.utilities)) utilities.add(token);
  }
  const declarations = await loadDeclarations(REPO_ROOT, [...utilities]);
  const declarationsOf = (tokens: string[]) =>
    tokens.flatMap((token) => declarations.get(token) ?? []);

  const byRule = new Map<ExtractedCssRule, PendingDrop[]>();
  for (const drop of pending) {
    byRule.set(drop.earlier, [...(byRule.get(drop.earlier) ?? []), drop]);
  }

  let guardCount = 0;
  for (const [rule, drops] of byRule) {
    const ruleTokens = tokenizeClassString(rule.utilities);
    const guardsByKey = new Map<string, { unless: string[]; tokens: string[] }>();

    for (const token of new Set(drops.flatMap((drop) => drop.tokens))) {
      const droppers = drops.filter((drop) => drop.tokens.includes(token));
      const leaks = droppers.some(
        (drop) =>
          findLeakedDeclarations(
            declarationsOf([token]),
            declarationsOf(tokenizeClassString(drop.later.utilities))
          ).length > 0
      );
      if (!leaks) continue;

      const unless = [...new Set(droppers.flatMap((drop) => drop.later.selectors))];
      const key = unless.join(",");
      const guard = guardsByKey.get(key) ?? { unless, tokens: [] };
      guard.tokens.push(token);
      guardsByKey.set(key, guard);
    }

    if (guardsByKey.size === 0) continue;

    const guards: RuleGuard[] = [...guardsByKey.values()].map((guard) => ({
      unless: guard.unless,
      utilities: ruleTokens.filter((token) => guard.tokens.includes(token)).join(" "),
    }));
    rule.guards = guards;
    guardCount += guards.length;

    // A guard is written after the main rule. If another utility of the same
    // rule sets the same property, moving the guarded one behind it could
    // change which of the two wins.
    const guardedTokens = guards.flatMap((guard) => tokenizeClassString(guard.utilities));
    const restDeclarations = declarationsOf(
      ruleTokens.filter((token) => !guardedTokens.includes(token))
    );
    const clashes = declarationsOf(guardedTokens).filter((declaration) =>
      restDeclarations.some(
        (other) =>
          other.selector === declaration.selector && other.property === declaration.property
      )
    );
    if (clashes.length > 0) {
      warnings.push({
        component: drops[0].component,
        kind: "merge-order",
        detail: `${rule.selectors[0]}: guarded ${guardedTokens.join(" ")} shares ${[
          ...new Set(clashes.map((clash) => clash.property)),
        ].join(", ")} with other utilities of the same rule; check the result with pnpm run test:compare`,
      });
    }
  }

  return guardCount;
}

/**
 * Moves utilities that only style the children (`*:w-full`) into child blocks.
 * See ChildRule for why. Tailwind itself says what each utility selects, so a
 * new variant upstream needs no change here.
 */
async function applyChildRules(results: ComponentTransformResult[]): Promise<number> {
  const hasChildVariant = (token: string): boolean =>
    splitVariants(token)
      .slice(0, -1)
      .some((variant) => variant === "*" || variant === "**");

  const candidates = new Set<string>();
  for (const result of results) {
    for (const rule of result.rules) {
      for (const token of tokenizeClassString(rule.utilities)) {
        if (hasChildVariant(token)) candidates.add(token);
      }
    }
  }
  if (candidates.size === 0) return 0;

  const declarations = await loadDeclarations(REPO_ROOT, [...candidates]);
  let count = 0;
  for (const result of results) {
    for (const rule of result.rules) {
      const byCombinator = new Map<ChildRule["combinator"], string[]>();
      for (const token of tokenizeClassString(rule.utilities)) {
        if (!candidates.has(token)) continue;
        const combinator = childCombinator(declarations.get(token) ?? []);
        if (!combinator) continue;
        byCombinator.set(combinator, [...(byCombinator.get(combinator) ?? []), token]);
      }
      if (byCombinator.size === 0) continue;
      rule.childRules = [...byCombinator].map(([combinator, tokens]) => ({
        combinator,
        tokens,
        utilities: tokens.map(withoutChildVariant).join(" "),
      }));
      count += rule.childRules.length;
    }
  }
  return count;
}

function describeGuard(unless: string[]): string {
  const classes = unless.length > 1
    ? `${unless.slice(0, -1).join(", ")} or ${unless[unless.length - 1]}`
    : unless[0];
  return `/* Left out with ${classes}, which replaces it. */`;
}

function renderRuleLines(rule: ExtractedCssRule): string[] {
  const lines: string[] = [];
  for (const block of guardedRuleBlocks(rule)) {
    if (block.unless) {
      lines.push(`  ${describeGuard(block.unless)}`);
    }
    if (block.children) {
      lines.push("  /* Styles the children. Wins over a child's own class, as it does upstream. */");
    }
    lines.push(`  ${block.selectors.join(",\n  ")} {`);
    lines.push(`    @apply ${block.utilities};`);
    lines.push("  }");
    lines.push("");
  }
  return lines;
}

function renderCssFile(componentTitle: string, rules: ExtractedCssRule[]): string {
  if (rules.length === 0) {
    return `/* Generated by Tidycn — ${componentTitle} (no extracted utility rules) */\n`;
  }

  const lines: string[] = [
    `/* Generated by Tidycn — ${componentTitle} */`,
    "@layer components {",
  ];

  for (const rule of rules) {
    lines.push(...renderRuleLines(rule));
  }

  if (lines[lines.length - 1] === "") {
    lines.pop();
  }
  lines.push("}");
  lines.push("");
  return lines.join("\n");
}

function buildRegistryCssObject(
  rules: ExtractedCssRule[]
): Record<string, Record<string, Record<string, Record<string, never>>>> {
  const layerRules: Record<string, Record<string, Record<string, never>>> = {};

  for (const rule of rules) {
    for (const block of guardedRuleBlocks(rule)) {
      layerRules[block.selectors.join(", ")] = {
        [`@apply ${block.utilities}`]: {},
      };
    }
  }

  return {
    "@layer components": layerRules,
  };
}

function buildCombinedCss(results: ComponentTransformResult[]): string {
  const sections: string[] = [
    "/* Generated by Tidycn — Full Component Stylesheet Bundle */",
    "@layer components {",
  ];

  for (const result of results) {
    if (result.rules.length === 0) continue;
    sections.push(`  /* ${result.name} */`);
    for (const rule of result.rules) {
      sections.push(...renderRuleLines(rule));
    }
  }

  if (sections[sections.length - 1] === "") {
    sections.pop();
  }
  sections.push("}");
  sections.push("");
  return sections.join("\n");
}

/** What the transform of one style produced. main() turns these into registry.json and the reports. */
interface StyleRun {
  style: StyleTarget;
  /** The mapping with this style's hashes, as the transform left it. */
  mapping: MappingConfig;
  results: ComponentTransformResult[];
  /** The components in the order their rules must have in one stylesheet. */
  stylesheetOrder: ComponentTransformResult[];
  warnings: TransformWarning[];
  guardCount: number;
  childRuleCount: number;
  /** Hook and lib items. The same for every style, so registry.json lists them once. */
  hookItems: Array<Record<string, unknown>>;
  /** Repository path -> content of every hook and lib file this style needs. */
  auxiliaryFiles: Map<string, string>;
}

/**
 * Transforms every component of one style and writes its component files,
 * stylesheets and the playground's copy of upstream. `defaultRun` is the run
 * of the default style, or undefined while that one is being transformed.
 */
async function transformStyle(
  stored: StoredMappingConfig,
  style: StyleTarget,
  defaultRun: StyleRun | undefined
): Promise<StyleRun> {
  const mapping = mappingForStyle(stored, style);
  const upstreamStyle = style.upstream;

  const uiOutDir = path.join(REPO_ROOT, style.registryDir, "ui");
  const stylesOutDir = path.join(REPO_ROOT, style.registryDir, "styles");
  // Hooks and lib files do not depend on the style. They are published once.
  const hooksOutDir = path.join(REPO_ROOT, "registry", "hooks");
  const libOutDir = path.join(REPO_ROOT, "registry", "lib");
  const playgroundUpstreamDir = path.join(REPO_ROOT, style.playgroundUpstreamDir);
  const playgroundHooksDir = path.join(REPO_ROOT, "apps", "playground", "src", "hooks");
  const playgroundLibDir = path.join(REPO_ROOT, "apps", "playground", "src", "lib");

  await Promise.all([
    mkdir(uiOutDir, { recursive: true }),
    mkdir(stylesOutDir, { recursive: true }),
    mkdir(hooksOutDir, { recursive: true }),
    mkdir(libOutDir, { recursive: true }),
    mkdir(playgroundUpstreamDir, { recursive: true }),
    mkdir(playgroundHooksDir, { recursive: true }),
    mkdir(playgroundLibDir, { recursive: true }),
  ]);

  const project = new Project({ useInMemoryFileSystem: true });
  const results: ComponentTransformResult[] = [];
  const allWarnings: TransformWarning[] = [];
  const pendingDrops: PendingDrop[] = [];

  // A class test in one component (button) decides how another one (spinner)
  // must be written, so every upstream file is read before the first is changed.
  const upstreamItems = new Map<string, UpstreamRegistryItem>();
  const probes: ClassProbe[] = [];
  for (const componentName of Object.keys(mapping.components)) {
    const cachePath = path.join(REPO_ROOT, "upstream-cache", upstreamStyle, `${componentName}.json`);
    const item = JSON.parse(await readFile(cachePath, "utf8")) as UpstreamRegistryItem;
    upstreamItems.set(componentName, item);
    for (const file of item.files.filter((f) => f.path.endsWith(".tsx"))) {
      const found = findClassProbes(file.content);
      for (const probe of found.probes) {
        if (!probes.some((p) => p.target === probe.target && p.substring === probe.substring)) {
          probes.push(probe);
        }
      }
      if (found.unparsed > 0) {
        allWarnings.push({
          component: componentName,
          kind: "class-probe",
          detail: `${found.unparsed} selector(s) test a class attribute in a form class-probes.ts does not read; elements they look at may need a marker class`,
        });
      }
    }
  }

  for (const [componentName, componentMapping] of Object.entries(mapping.components)) {
    const cachePath = path.join(REPO_ROOT, "upstream-cache", upstreamStyle, `${componentName}.json`);
    const upstreamItem = upstreamItems.get(componentName)!;

    const primaryFile = upstreamItem.files.find((f) => f.path.endsWith(".tsx"));
    if (!primaryFile) {
      throw new Error(`No .tsx file found in ${cachePath}`);
    }

    const upstreamHash = sha256(primaryFile.content);

    const upstreamMirrorFile = project.createSourceFile(
      `${componentName}.upstream.tsx`,
      primaryFile.content,
      { overwrite: true }
    );
    normalizeUpstreamImportsAndIcons(upstreamMirrorFile, upstreamStyle, "mirror");

    const sourceFile = project.createSourceFile(
      `${componentName}.tsx`,
      primaryFile.content,
      { overwrite: true }
    );
    normalizeUpstreamImportsAndIcons(sourceFile, upstreamStyle, "registry");

    const rules: ExtractedCssRule[] = [];
    const warnings: TransformWarning[] = [];

    transformCvaCalls(
      sourceFile,
      componentName,
      componentMapping,
      rules,
      warnings,
      pendingDrops
    );
    transformSlotElements(
      sourceFile,
      componentName,
      componentMapping,
      rules,
      warnings,
      pendingDrops,
      mapping.prefix,
      probes
    );
    moveStyleHelpersLast(rules, componentMapping);

    const dependencies = collectExternalDependencies(
      sourceFile,
      upstreamItem.dependencies
    );
    const registryDependencies = upstreamItem.registryDependencies ?? [];

    const outputTsxPath = path.join(uiOutDir, `${componentName}.tsx`);
    const outputCssPath = path.join(stylesOutDir, `${componentName}.css`);
    const upstreamMirrorPath = path.join(playgroundUpstreamDir, `${componentName}.tsx`);

    await writeFile(upstreamMirrorPath, upstreamMirrorFile.getFullText(), "utf8");
    await writeFile(outputTsxPath, sourceFile.getFullText(), "utf8");

    results.push({
      name: componentName,
      sourceTsxPath: primaryFile.path,
      outputTsxPath: path.relative(REPO_ROOT, outputTsxPath),
      outputCssPath: path.relative(REPO_ROOT, outputCssPath),
      dependencies,
      registryDependencies,
      rules,
      warnings,
      upstreamHash,
    });
    allWarnings.push(...warnings);
  }

  // Guards depend on every rule of a component, so the CSS is written last.
  const guardCount = await applyMergeGuards(pendingDrops, allWarnings);
  const childRuleCount = await applyChildRules(results);
  for (const result of results) {
    await writeFile(
      path.join(REPO_ROOT, result.outputCssPath),
      renderCssFile(mapping.components[result.name].title, result.rules),
      "utf8"
    );
  }

  // A numbered class name (.tcn-sidebar-2) means the mapping generator hit a
  // name that was taken. It says nothing about the element, so it must be
  // replaced by a descriptive name in mapping.json before it ships.
  const numbered = results.flatMap((result) =>
    result.rules.flatMap((rule) =>
      rule.selectors
        .filter((selector) => /-\d+(-|$)/.test(selector))
        .map((selector) => `${selector} (${result.name}:${rule.sourceKey})`)
    )
  );
  if (numbered.length > 0) {
    throw new Error(
      `Numbered class names need a descriptive name in mapping.json:\n  - ${numbered.join("\n  - ")}`
    );
  }

  // Verify global selector uniqueness across all components
  const seenSelectors = new Map<string, string>();
  const collisions: string[] = [];
  for (const result of results) {
    for (const rule of result.rules) {
      for (const sel of rule.selectors) {
        const owner = seenSelectors.get(sel);
        if (owner) {
          collisions.push(`${sel} (${owner} vs ${result.name}:${rule.sourceKey})`);
        } else {
          seenSelectors.set(sel, `${result.name}:${rule.sourceKey}`);
        }
      }
    }
  }
  if (collisions.length > 0) {
    throw new Error(`Duplicate CSS selectors detected:\n  - ${collisions.join("\n  - ")}`);
  }

  // Copy auxiliary hook/lib registry items
  const hookItems: Array<Record<string, unknown>> = [];
  const auxiliaryFiles = new Map<string, string>();
  for (const hookName of mapping.hooks ?? []) {
    const cachePath = path.join(REPO_ROOT, "upstream-cache", upstreamStyle, `${hookName}.json`);
    const upstreamHook = JSON.parse(
      await readFile(cachePath, "utf8")
    ) as UpstreamRegistryItem;

    const itemFiles: Array<{ path: string; type: string }> = [];

    for (const file of upstreamHook.files) {
      const fileName = path.basename(file.path);
      const isLib = file.type === "registry:lib" || file.path.includes("/lib/");
      const outDir = isLib ? libOutDir : hooksOutDir;
      const mirrorDir = isLib ? playgroundLibDir : playgroundHooksDir;

      const outPath = path.join(outDir, fileName);
      const mirrorPath = path.join(mirrorDir, fileName);
      for (const [target, filePath] of [
        ["registry", outPath],
        ["mirror", mirrorPath],
      ] as const) {
        const hookSource = project.createSourceFile(`aux_${target}_${fileName}`, file.content, {
          overwrite: true,
        });
        normalizeUpstreamImportsAndIcons(hookSource, upstreamStyle, target);
        auxiliaryFiles.set(path.relative(REPO_ROOT, filePath), hookSource.getFullText());
      }

      itemFiles.push({
        path: path.relative(REPO_ROOT, outPath),
        type: file.type,
      });
    }

    hookItems.push({
      name: upstreamHook.name,
      type: upstreamHook.type,
      ...(upstreamHook.dependencies?.length
        ? { dependencies: upstreamHook.dependencies }
        : {}),
      files: itemFiles,
    });
  }

  if (!defaultRun) {
    for (const [file, content] of auxiliaryFiles) {
      await writeFile(path.join(REPO_ROOT, file), content, "utf8");
    }
  } else {
    // One copy of each hook and lib file serves every style. That only holds
    // while upstream ships the same file in each of them.
    const files = new Set([...auxiliaryFiles.keys(), ...defaultRun.auxiliaryFiles.keys()]);
    const differing = [...files].filter(
      (file) => auxiliaryFiles.get(file) !== defaultRun.auxiliaryFiles.get(file)
    );
    if (
      differing.length > 0 ||
      JSON.stringify(hookItems) !== JSON.stringify(defaultRun.hookItems)
    ) {
      throw new Error(
        `Style "${style.name}" needs hook or lib files that differ from the ones of "${defaultRun.style.name}": ${
          differing.join(", ") || "the item definitions"
        }. They are published once for all styles; publish them per style before syncing this change.`
      );
    }
  }

  // Write combined optional stylesheet bundle. A component that restyles
  // another one (Field restyles Label) must come after it to win in CSS.
  const stylesheetOrder = orderByDependencies(results);
  const combinedCssPath = path.join(stylesOutDir, "tidycn.css");
  await writeFile(combinedCssPath, buildCombinedCss(stylesheetOrder), "utf8");

  return {
    style,
    mapping,
    results,
    stylesheetOrder,
    warnings: allWarnings,
    guardCount,
    childRuleCount,
    hookItems,
    auxiliaryFiles,
  };
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

async function main(): Promise<void> {
  const mappingPath = path.join(REPO_ROOT, "mapping.json");
  const stored = JSON.parse(await readFile(mappingPath, "utf8")) as StoredMappingConfig;
  const styles = resolveStyles(stored.upstream);

  // The default style first: the other styles are checked against its hooks.
  const runs: StyleRun[] = [];
  for (const style of styles) {
    runs.push(await transformStyle(stored, style, runs[0]));
  }
  const defaultRun = runs[0];

  // Upstream lists dependencies by bare name ("button"), which the shadcn CLI
  // resolves against upstream shadcn/ui, not this registry. Point every
  // dependency this registry also publishes at its own GitHub address
  // ("owner/repo/button#v1.2.3") so installing one Tidycn component never pulls
  // in (or overwrites a Tidycn file with) the upstream version.
  //
  // The address carries the release tag of the version in package.json. A
  // release bumps that version, regenerates this file and tags the commit, so
  // an item and its dependencies always come from the same release, also when
  // someone installs an older tag. See RELEASING.md.
  const githubRepo = stored.registry.homepage.match(
    /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/
  )?.[1];
  if (!githubRepo) {
    throw new Error(
      `mapping.registry.homepage must be a GitHub repository URL, got "${stored.registry.homepage}"`
    );
  }
  const { version: releaseVersion } = JSON.parse(
    await readFile(path.join(REPO_ROOT, "package.json"), "utf8")
  ) as { version?: string };
  if (!releaseVersion || !/^\d+\.\d+\.\d+$/.test(releaseVersion)) {
    throw new Error(`package.json version must look like 1.2.3, got "${releaseVersion}"`);
  }
  const sharedItemNames = new Set(defaultRun.hookItems.map((item) => String(item.name)));

  // Write root registry.json following shadcn GitHub Registry schema. The
  // default style keeps its plain item names ("button"); every other style
  // follows under its own name ("rhea/button").
  const registryItems = runs.flatMap((run) => {
    const { style, results, stylesheetOrder } = run;
    const componentNames = new Set(results.map((result) => result.name));
    const toOwnRegistryDependency = (dep: string) =>
      registryDependencyAddress(dep, {
        repo: githubRepo,
        version: releaseVersion,
        style,
        componentNames,
        sharedItemNames,
      });

    return [
      ...results.map((result) => {
        const meta = run.mapping.components[result.name];
        return {
          name: `${style.itemPrefix}${result.name}`,
          type: "registry:ui",
          title: meta.title,
          description: style.isDefault
            ? meta.description
            : `${meta.description} ${capitalize(style.name)} style.`,
          ...(result.dependencies.length > 0 ? { dependencies: result.dependencies } : {}),
          ...(result.registryDependencies.length > 0
            ? {
                registryDependencies: result.registryDependencies.map(
                  toOwnRegistryDependency
                ),
              }
            : {}),
          files: [
            {
              path: result.outputTsxPath,
              type: "registry:ui",
            },
          ],
          ...(result.rules.length > 0
            ? { css: buildRegistryCssObject(result.rules) }
            : {}),
        };
      }),
      ...(style.isDefault ? run.hookItems : []),
      {
        // A plain item: as "registry:style" the CLI treats it as a new style
        // and asks before overwriting the project's CSS variables.
        name: `${style.itemPrefix}tidycn-styles`,
        type: "registry:item",
        title: style.isDefault
          ? "Tidycn Full Stylesheet"
          : `Tidycn Full Stylesheet (${capitalize(style.name)})`,
        description: style.isDefault
          ? "Optional combined Tailwind v4 @layer components bundle for all Tidycn components."
          : `Optional combined Tailwind v4 @layer components bundle for all Tidycn components in the ${capitalize(style.name)} style.`,
        files: [],
        css: buildRegistryCssObject(stylesheetOrder.flatMap((result) => result.rules)),
      },
    ];
  });

  const registryJson = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: stored.registry.name,
    homepage: stored.registry.homepage,
    items: registryItems,
  };

  await writeFile(
    path.join(REPO_ROOT, "registry.json"),
    `${JSON.stringify(registryJson, null, 2)}\n`,
    "utf8"
  );

  // Persist updated hashes back into mapping.json
  for (const run of runs) {
    storeStyleHashes(stored, run.mapping, run.style);
  }
  await writeFile(mappingPath, `${JSON.stringify(stored, null, 2)}\n`, "utf8");

  for (const run of runs) {
    const { style, mapping, results } = run;
    const reportDir = path.join(REPO_ROOT, style.reportDir);
    await mkdir(reportDir, { recursive: true });

    // Write upstream-snapshot.json report
    const snapshot: SnapshotReport = {
      generatedAt: new Date().toISOString(),
      style: style.upstream,
      components: Object.fromEntries(
        results.map((result) => [
          result.name,
          {
            upstreamHash: result.upstreamHash,
            rules: Object.fromEntries(
              result.rules.map((rule) => [
                rule.sourceKey,
                {
                  selectors: rule.selectors,
                  hash: rule.hash,
                  drifted: rule.drifted,
                },
              ])
            ),
          },
        ])
      ),
      warnings: run.warnings,
    };

    // Keep the previous timestamp when nothing else changed, so a run that
    // changes no output leaves the working tree clean.
    const snapshotPath = path.join(reportDir, "upstream-snapshot.json");
    try {
      const previous = JSON.parse(await readFile(snapshotPath, "utf8")) as SnapshotReport;
      const sameContent =
        JSON.stringify({ ...previous, generatedAt: "" }) ===
        JSON.stringify({ ...snapshot, generatedAt: "" });
      if (sameContent) snapshot.generatedAt = previous.generatedAt;
    } catch {
      // No readable previous snapshot: write a fresh one.
    }

    await writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

    // Generate structured class reference (classes.json + CLASSES.md) for humans and AI
    const classCatalog = buildClassCatalog(mapping, results);
    await writeFile(
      path.join(reportDir, "classes.json"),
      `${JSON.stringify(classCatalog, null, 2)}\n`,
      "utf8"
    );
    await writeFile(
      path.join(reportDir, "CLASSES.md"),
      renderClassesMarkdown(mapping, classCatalog, style),
      "utf8"
    );

    const totalRules = results.reduce((sum, r) => sum + r.rules.length, 0);
    const totalDrifted = results.reduce(
      (sum, r) => sum + r.rules.filter((rule) => rule.drifted).length,
      0
    );
    console.log(
      `[${style.name}] Transformed ${results.length} UI component(s) and ${run.hookItems.length} auxiliary item(s): ${totalRules} CSS rule(s), ${run.guardCount} merge guard(s), ${run.childRuleCount} child rule(s), ${totalDrifted} drifted, ${run.warnings.length} warning(s).`
    );

    if (run.warnings.length > 0) {
      console.warn(`\n[${style.name}] Warnings:`);
      for (const warning of run.warnings) {
        console.warn(`  [${warning.component}] (${warning.kind}) ${warning.detail}`);
      }
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
