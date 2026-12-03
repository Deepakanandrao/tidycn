import assert from "node:assert/strict";
import { test } from "node:test";
import {
  childCombinator,
  findDroppedTokens,
  findLeakedDeclarations,
  findSelfDroppedTokens,
  guardedRuleBlocks,
  orderByDependencies,
  withoutChildVariant,
  withoutTokens,
} from "./merge-guards.js";

test("a later arbitrary font size drops the earlier named one", () => {
  assert.deepEqual(findDroppedTokens(["text-sm", "h-8"], ["text-[0.8rem]"]), ["text-sm"]);
});

test("a later, narrower padding does not drop the earlier one", () => {
  assert.deepEqual(findDroppedTokens(["px-2"], ["pl-4"]), []);
});

test("size-* drops an earlier height", () => {
  assert.deepEqual(findDroppedTokens(["h-8", "w-full", "inline-flex"], ["size-6"]), ["h-8", "w-full"]);
});

test("variants only conflict with the same variant", () => {
  assert.deepEqual(findDroppedTokens(["hover:bg-muted", "bg-primary"], ["bg-transparent"]), ["bg-primary"]);
});

test("conflicts inside the earlier string are not attributed to the later one", () => {
  assert.deepEqual(findDroppedTokens(["p-2", "p-4"], ["flex"]), []);
  assert.deepEqual(findSelfDroppedTokens(["p-2", "p-4"]), ["p-2"]);
});

test("the button base loses text-sm and rounded-lg to size sm", () => {
  const base = "inline-flex shrink-0 items-center rounded-lg border text-sm font-medium".split(" ");
  const sm = "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem]".split(" ");
  assert.deepEqual(findDroppedTokens(base, sm), ["rounded-lg", "text-sm"]);
});

const decl = (selector: string, property: string, conditions: string[] = []) => ({
  selector,
  property,
  conditions,
});

test("text-sm leaks its line height past an arbitrary font size", () => {
  const textSm = [decl("&", "font-size"), decl("&", "line-height")];
  assert.deepEqual(findLeakedDeclarations(textSm, [decl("&", "font-size")]), [
    decl("&", "line-height"),
  ]);
  assert.deepEqual(
    findLeakedDeclarations(textSm, [decl("&", "font-size"), decl("&", "line-height")]),
    []
  );
});

test("an unconditional replacement covers a declaration inside @supports or @media", () => {
  const dropped = [
    decl("&:disabled", "background-color"),
    decl("&:disabled", "background-color", ["@supports (color: color-mix(in lab, red, red))"]),
  ];
  assert.deepEqual(findLeakedDeclarations(dropped, [decl("&:disabled", "background-color")]), []);
});

test("a replacement that applies in fewer cases does not cover the dropped declaration", () => {
  const dropped = [decl("&:hover", "color")];
  const replacement = [decl("&:hover", "color", ["@media (hover: hover)"])];
  assert.deepEqual(findLeakedDeclarations(dropped, replacement), dropped);
  assert.deepEqual(findLeakedDeclarations(dropped, [decl("&", "color")]), dropped);
});

test("withoutTokens removes one occurrence per token and keeps the order", () => {
  assert.deepEqual(withoutTokens(["a", "b", "a", "c"], ["a", "c"]), ["b", "a"]);
});

test("guardedRuleBlocks splits guarded utilities into :where(:not()) rules", () => {
  assert.deepEqual(
    guardedRuleBlocks({
      selectors: [".tcn-btn", ".tcn-button"],
      utilities: "inline-flex text-sm font-medium",
      guards: [{ unless: [".tcn-btn-xs", ".tcn-btn-sm"], utilities: "text-sm" }],
    }),
    [
      { selectors: [".tcn-btn", ".tcn-button"], utilities: "inline-flex font-medium" },
      {
        selectors: [
          ".tcn-btn:where(:not(.tcn-btn-xs, .tcn-btn-sm))",
          ".tcn-button:where(:not(.tcn-btn-xs, .tcn-btn-sm))",
        ],
        utilities: "text-sm",
        unless: [".tcn-btn-xs", ".tcn-btn-sm"],
      },
    ]
  );
});

test("guardedRuleBlocks returns the rule unchanged when it has no guards", () => {
  assert.deepEqual(guardedRuleBlocks({ selectors: [".tcn-card"], utilities: "flex gap-4" }), [
    { selectors: [".tcn-card"], utilities: "flex gap-4" },
  ]);
});

test("orderByDependencies puts each component after the ones it depends on", () => {
  const items = [
    { name: "button", registryDependencies: [] },
    { name: "field", registryDependencies: ["label", "separator"] },
    { name: "label", registryDependencies: [] },
    { name: "menubar", registryDependencies: ["dropdown-menu"] },
    { name: "separator", registryDependencies: [] },
  ];
  assert.deepEqual(
    orderByDependencies(items).map((item) => item.name),
    ["button", "label", "separator", "field", "menubar"]
  );
});

test("orderByDependencies survives a dependency cycle", () => {
  const items = [
    { name: "a", registryDependencies: ["b"] },
    { name: "b", registryDependencies: ["a"] },
  ];
  assert.deepEqual(orderByDependencies(items).map((item) => item.name), ["b", "a"]);
});

test("childCombinator recognises utilities that only style children or descendants", () => {
  const child = [{ selector: ":is(& > *)", property: "width", conditions: [] }];
  const descendant = [{ selector: ":is(& *)", property: "width", conditions: [] }];
  const inContainer = [{ selector: ":is(& > *)", property: "width", conditions: ["@container field-group (width >= 48rem)"] }];
  assert.equal(childCombinator(child), ">");
  assert.equal(childCombinator(descendant), " ");
  assert.equal(childCombinator(inContainer), ">");
});

test("childCombinator ignores utilities with a condition on the child or on the element", () => {
  assert.equal(childCombinator([{ selector: ':is(& > *)[data-slot="field"]', property: "padding", conditions: [] }]), null);
  assert.equal(childCombinator([{ selector: "&:hover", property: "width", conditions: [] }]), null);
  assert.equal(childCombinator([{ selector: "&", property: "width", conditions: [] }]), null);
  assert.equal(childCombinator([]), null);
});

test("withoutChildVariant removes only the child variant", () => {
  assert.equal(withoutChildVariant("*:w-full"), "w-full");
  assert.equal(withoutChildVariant("**:text-sm"), "text-sm");
  assert.equal(withoutChildVariant("@md/field-group:*:w-auto"), "@md/field-group:w-auto");
  assert.equal(withoutChildVariant("data-[a=b:c]:*:p-2"), "data-[a=b:c]:p-2");
  assert.equal(withoutChildVariant("w-full"), "w-full");
});

test("guardedRuleBlocks writes child utilities as a rule on the children", () => {
  const blocks = guardedRuleBlocks({
    selectors: [".tcn-field-orientation-responsive"],
    utilities: "flex-col *:w-full @md/field-group:flex-row @md/field-group:*:w-auto [&>.sr-only]:w-auto",
    childRules: [
      { combinator: ">", tokens: ["*:w-full", "@md/field-group:*:w-auto"], utilities: "w-full @md/field-group:w-auto" },
    ],
  });
  assert.deepEqual(blocks, [
    {
      selectors: [".tcn-field-orientation-responsive"],
      utilities: "flex-col @md/field-group:flex-row [&>.sr-only]:w-auto",
    },
    {
      selectors: [".tcn-field-orientation-responsive > :not(_)"],
      utilities: "w-full @md/field-group:w-auto",
      children: true,
    },
  ]);
});
