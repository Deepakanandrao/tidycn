import { twMerge } from "cn";
import { splitVariants, tokenizeClassString } from "./tokens.js";

/**
 * Upstream components build class lists with `cn()`, which drops an earlier
 * class when a later one conflicts with it (`text-sm` followed by
 * `text-[0.8rem]` keeps only the second). Tidycn turns each class string into
 * its own CSS rule, so nothing is dropped at runtime. These helpers find the
 * classes upstream would drop, so the transformer can emit CSS that matches.
 */

function mergeTokens(tokens: string[]): string[] {
  const merged = twMerge(tokens.join(" ")).trim();
  return merged.length > 0 ? merged.split(/\s+/) : [];
}

/** Removes one occurrence of each `remove` token from `tokens`, keeping the order. */
export function withoutTokens(tokens: string[], remove: string[]): string[] {
  const remaining = [...remove];
  const result: string[] = [];
  for (const token of tokens) {
    const index = remaining.indexOf(token);
    if (index === -1) {
      result.push(token);
    } else {
      remaining.splice(index, 1);
    }
  }
  return result;
}

/** Tokens of one class string that `cn()` drops because a later token in the same string conflicts. */
export function findSelfDroppedTokens(tokens: string[]): string[] {
  return withoutTokens(tokens, mergeTokens(tokens));
}

/**
 * Tokens of `earlier` that `cn()` drops when the `later` tokens follow them.
 * Conflicts inside `earlier` itself are not counted (see findSelfDroppedTokens).
 */
export function findDroppedTokens(earlier: string[], later: string[]): string[] {
  const earlierKept = mergeTokens(earlier);
  const laterKept = mergeTokens(later);
  const merged = mergeTokens([...earlierKept, ...laterKept]);
  // cn() keeps surviving classes in order and the last conflicting class wins,
  // so everything `later` contributes sits at the end of the merged list.
  const survivors = merged.slice(0, Math.max(0, merged.length - laterKept.length));
  return withoutTokens(earlierKept, survivors);
}

/** One CSS declaration a utility produces. */
export interface Declaration {
  /** Selector the declaration applies to, with the class itself written as "&". */
  selector: string;
  property: string;
  /** At-rules around it, for example "@media (hover: hover)". */
  conditions: string[];
}

/**
 * Declarations of a dropped utility that the replacing utilities do not
 * override. When a rule with the replacements comes later in the stylesheet it
 * wins every declaration it repeats (same selector, same property, no extra
 * condition). Whatever is left would still apply in Tidycn although upstream
 * dropped it: `text-sm` sets a line height that `text-[0.8rem]` does not.
 */
export function findLeakedDeclarations(
  dropped: Declaration[],
  replacements: Declaration[]
): Declaration[] {
  return dropped.filter(
    (declaration) =>
      !replacements.some(
        (replacement) =>
          replacement.selector === declaration.selector &&
          replacement.property === declaration.property &&
          replacement.conditions.every((condition) => declaration.conditions.includes(condition))
      )
  );
}

/** Utilities of a rule that only apply while none of the `unless` classes is present. */
export interface RuleGuard {
  unless: string[];
  utilities: string;
}

/**
 * Utilities a class applies to its children with no condition of its own, such
 * as `*:w-full`. As a utility, Tailwind writes `*:w-full` after every plain
 * utility, so upstream it wins over a child's own `w-fit`. A `.tcn-*` rule
 * cannot count on its position for that (the child's rule may belong to a
 * component installed later), so these utilities get a block of their own with
 * a selector that weighs slightly more: `.tcn-field-orientation-vertical > :not(_)`.
 * `_` matches no element, so `:not(_)` matches every child and adds the weight
 * of one tag name. A child's own state rules still win, as they do upstream.
 */
export interface ChildRule {
  /** ">" for `*:`, " " for `**:`. */
  combinator: ">" | " ";
  /** The tokens as upstream writes them (`*:w-full`). */
  tokens: string[];
  /** The same utilities without the child variant (`w-full`). */
  utilities: string;
}

export interface RuleBlock {
  selectors: string[];
  utilities: string;
  /** Set on guard blocks: the classes that switch this block off. */
  unless?: string[];
  /** Set on blocks that style the children of the class. */
  children?: boolean;
}

/**
 * Says whether a utility does nothing but style the children (">") or the
 * descendants (" ") of its element, going by the declarations Tailwind
 * produces for it. A utility with a further condition on the child
 * (`*:data-[slot=x]:p-2`) already outweighs a plain class and returns null.
 */
export function childCombinator(declarations: Declaration[]): ">" | " " | null {
  if (declarations.length === 0) return null;
  const normalize = (selector: string) => selector.replace(/\s+/g, " ").trim();
  if (declarations.every((d) => normalize(d.selector) === ":is(& > *)")) return ">";
  if (declarations.every((d) => normalize(d.selector) === ":is(& *)")) return " ";
  return null;
}

/** "@md/field-group:*:w-auto" -> "@md/field-group:w-auto". */
export function withoutChildVariant(token: string): string {
  return splitVariants(token)
    .filter((part, index, parts) => index === parts.length - 1 || (part !== "*" && part !== "**"))
    .join(":");
}

/**
 * Turns a rule into the CSS blocks to write. A guarded utility moves out of the
 * main block into `.tcn-x:where(:not(.tcn-x-sm)) { ... }`, so it stops applying
 * when a class that replaces it is on the element. `:where()` keeps the
 * specificity equal to the plain class, so later rules and utilities still win.
 */
export function guardedRuleBlocks(rule: {
  selectors: string[];
  utilities: string;
  guards?: RuleGuard[];
  childRules?: ChildRule[];
}): RuleBlock[] {
  const guards = rule.guards ?? [];
  const childRules = rule.childRules ?? [];
  if (guards.length === 0 && childRules.length === 0) {
    return [{ selectors: rule.selectors, utilities: rule.utilities }];
  }

  const split = (value: string) => tokenizeClassString(value);
  const moved = [
    ...guards.flatMap((guard) => split(guard.utilities)),
    ...childRules.flatMap((child) => child.tokens),
  ];
  const remaining = withoutTokens(split(rule.utilities), moved);

  const blocks: RuleBlock[] = [];
  if (remaining.length > 0) {
    blocks.push({ selectors: rule.selectors, utilities: remaining.join(" ") });
  }
  for (const guard of guards) {
    const condition = `:where(:not(${guard.unless.join(", ")}))`;
    blocks.push({
      selectors: rule.selectors.map((selector) => `${selector}${condition}`),
      utilities: guard.utilities,
      unless: guard.unless,
    });
  }
  for (const child of childRules) {
    const target = child.combinator === ">" ? " > :not(_)" : " :not(_)";
    blocks.push({
      selectors: rule.selectors.map((selector) => `${selector}${target}`),
      utilities: child.utilities,
      children: true,
    });
  }
  return blocks;
}

/**
 * Orders components so each one comes after the components it depends on. A
 * component that restyles another (Field restyles Label) needs its rules later
 * in the stylesheet to win, the same way its classes come later in upstream's
 * class list.
 */
export function orderByDependencies<T extends { name: string; registryDependencies: string[] }>(
  items: T[]
): T[] {
  const byName = new Map(items.map((item) => [item.name, item]));
  const ordered: T[] = [];
  const visited = new Set<string>();

  const visit = (item: T): void => {
    if (visited.has(item.name)) return;
    visited.add(item.name);
    for (const dependency of item.registryDependencies) {
      const target = byName.get(dependency);
      if (target) visit(target);
    }
    ordered.push(item);
  };

  for (const item of items) visit(item);
  return ordered;
}
