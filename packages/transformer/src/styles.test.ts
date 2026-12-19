import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mappingForStyle,
  registryDependencyAddress,
  resolveStyles,
  selectStyles,
  storeStyleHashes,
  type StoredMappingConfig,
} from "./styles.js";

const UPSTREAM = {
  base: "base" as const,
  registryBaseUrl: "https://ui.shadcn.com/r/styles",
  defaultStyle: "nova",
  styles: { nova: "base-nova", rhea: "base-rhea" },
};

function storedMapping(): StoredMappingConfig {
  return {
    upstream: structuredClone(UPSTREAM),
    prefix: "tcn",
    registry: { name: "tidycn", homepage: "https://github.com/acme/tidycn" },
    hooks: ["use-mobile"],
    components: {
      button: {
        title: "Button",
        description: "A button.",
        cva: {
          buttonVariants: {
            base: { className: "tcn-btn", hashes: { nova: "n-base", rhea: "r-base" } },
            variants: {
              variant: {
                destructive: {
                  className: "tcn-btn-destructive",
                  aliases: ["tcn-btn-danger"],
                  hashes: { nova: "n-destructive" },
                },
              },
            },
          },
        },
        slots: { "button-icon": { className: "tcn-btn-icon", hashes: {} } },
        modifiers: { "inset:true": { className: "tcn-btn-inset", hashes: { rhea: "r-inset" } } },
      },
    },
  };
}

test("the default style keeps the item names and folders Tidycn already publishes", () => {
  const [nova] = resolveStyles(UPSTREAM);
  assert.deepEqual(nova, {
    name: "nova",
    upstream: "base-nova",
    isDefault: true,
    itemPrefix: "",
    registryDir: "registry",
    reportDir: "",
    playgroundUpstreamDir: "apps/playground/src/upstream",
  });
});

test("another style gets its own item names and folders", () => {
  const rhea = resolveStyles(UPSTREAM)[1];
  assert.deepEqual(rhea, {
    name: "rhea",
    upstream: "base-rhea",
    isDefault: false,
    itemPrefix: "rhea/",
    registryDir: "registry/rhea",
    reportDir: "registry/rhea",
    playgroundUpstreamDir: "apps/playground/src/upstream-rhea",
  });
});

test("the default style comes first, whatever the order in mapping.json", () => {
  const styles = resolveStyles({ ...UPSTREAM, styles: { rhea: "base-rhea", nova: "base-nova" } });
  assert.deepEqual(styles.map((style) => style.name), ["nova", "rhea"]);
});

test("a default style that is not listed is refused", () => {
  assert.throws(() => resolveStyles({ ...UPSTREAM, defaultStyle: "unlisted" }), /defaultStyle "unlisted"/);
});

test("a style name that would collide with a registry folder or break an address is refused", () => {
  for (const name of ["ui", "styles", "hooks", "lib", "Rhea", "rhea/2", ""]) {
    assert.throws(
      () => resolveStyles({ ...UPSTREAM, styles: { nova: "base-nova", [name]: "base-rhea" } }),
      /style name/,
      `"${name}" should be refused`
    );
  }
});

test("selectStyles returns every style by default and the named ones on request", () => {
  const styles = resolveStyles(UPSTREAM);
  assert.deepEqual(selectStyles(styles, undefined).map((style) => style.name), ["nova", "rhea"]);
  assert.deepEqual(selectStyles(styles, ["rhea"]).map((style) => style.name), ["rhea"]);
  assert.deepEqual(selectStyles(styles, ["base-rhea"]).map((style) => style.name), ["rhea"]);
  assert.throws(() => selectStyles(styles, ["unlisted"]), /Unknown style "unlisted".*nova, rhea/);
});

test("mappingForStyle gives every rule the hash of that style", () => {
  const stored = storedMapping();
  const rhea = resolveStyles(stored.upstream)[1];
  const working = mappingForStyle(stored, rhea);

  assert.equal(working.upstream.style, "base-rhea");
  const button = working.components.button;
  assert.deepEqual(button.cva!.buttonVariants.base, { className: "tcn-btn", hash: "r-base" });
  // No hash for this style yet: an empty hash, which the transformer reads as "new, not drifted".
  assert.deepEqual(button.cva!.buttonVariants.variants!.variant.destructive, {
    className: "tcn-btn-destructive",
    aliases: ["tcn-btn-danger"],
    hash: "",
  });
  assert.deepEqual(button.slots["button-icon"], { className: "tcn-btn-icon", hash: "" });
  assert.deepEqual(button.modifiers!["inset:true"], { className: "tcn-btn-inset", hash: "r-inset" });
});

test("mappingForStyle does not change the stored mapping", () => {
  const stored = storedMapping();
  const before = structuredClone(stored);
  const working = mappingForStyle(stored, resolveStyles(stored.upstream)[0]);
  working.components.button.cva!.buttonVariants.base.hash = "changed";
  assert.deepEqual(stored, before);
});

test("storeStyleHashes writes one style's hashes back and leaves the other style alone", () => {
  const stored = storedMapping();
  const rhea = resolveStyles(stored.upstream)[1];
  const working = mappingForStyle(stored, rhea);
  working.components.button.cva!.buttonVariants.base.hash = "r-base-2";
  working.components.button.cva!.buttonVariants.variants!.variant.destructive.hash = "r-destructive";
  working.components.button.slots["button-icon"].hash = "r-icon";

  storeStyleHashes(stored, working, rhea);

  const button = stored.components.button;
  assert.deepEqual(button.cva!.buttonVariants.base.hashes, { nova: "n-base", rhea: "r-base-2" });
  assert.deepEqual(button.cva!.buttonVariants.variants!.variant.destructive.hashes, {
    nova: "n-destructive",
    rhea: "r-destructive",
  });
  assert.deepEqual(button.slots["button-icon"].hashes, { rhea: "r-icon" });
});

test("a rule this style does not use keeps no empty hash", () => {
  const stored = storedMapping();
  const nova = resolveStyles(stored.upstream)[0];
  storeStyleHashes(stored, mappingForStyle(stored, nova), nova);
  assert.deepEqual(stored.components.button.modifiers!["inset:true"].hashes, { rhea: "r-inset" });
  assert.deepEqual(stored.components.button.slots["button-icon"].hashes, {});
});

test("hashes are stored in the order of the styles, so mapping.json does not reshuffle", () => {
  const stored = storedMapping();
  const [nova, rhea] = resolveStyles(stored.upstream);
  const slot = stored.components.button.slots["button-icon"];

  const rheaWorking = mappingForStyle(stored, rhea);
  rheaWorking.components.button.slots["button-icon"].hash = "r-icon";
  storeStyleHashes(stored, rheaWorking, rhea);
  const novaWorking = mappingForStyle(stored, nova);
  novaWorking.components.button.slots["button-icon"].hash = "n-icon";
  storeStyleHashes(stored, novaWorking, nova);

  assert.deepEqual(Object.keys(slot.hashes), ["nova", "rhea"]);
});

test("a dependency on one of the style's own components points at that style and release", () => {
  const rhea = resolveStyles(UPSTREAM)[1];
  const address = (dependency: string) =>
    registryDependencyAddress(dependency, {
      repo: "acme/tidycn",
      version: "1.2.3",
      style: rhea,
      componentNames: new Set(["button", "dialog"]),
      sharedItemNames: new Set(["use-mobile"]),
    });

  assert.equal(address("button"), "acme/tidycn/rhea/button#v1.2.3");
  // Hooks and lib files are the same in every style and are published once.
  assert.equal(address("use-mobile"), "acme/tidycn/use-mobile#v1.2.3");
  // Not published here: left for the shadcn CLI to resolve.
  assert.equal(address("utils"), "utils");
  assert.equal(address("https://example.com/r/x.json"), "https://example.com/r/x.json");
});

test("the default style's dependencies keep the address they have today", () => {
  const nova = resolveStyles(UPSTREAM)[0];
  assert.equal(
    registryDependencyAddress("button", {
      repo: "acme/tidycn",
      version: "1.2.3",
      style: nova,
      componentNames: new Set(["button"]),
      sharedItemNames: new Set(),
    }),
    "acme/tidycn/button#v1.2.3"
  );
});

// scripts/*.mjs are plain Node and cannot import this TypeScript module, so
// scripts/lib/styles.mjs repeats the layout. This test keeps the two the same.
test("the scripts' copy of the layout agrees with resolveStyles", async () => {
  const helper = (await import(
    new URL("../../../scripts/lib/styles.mjs", import.meta.url).href
  )) as {
    resolveStyle: (mapping: { upstream: typeof UPSTREAM }, name?: string) => Record<string, unknown>;
  };

  for (const style of resolveStyles(UPSTREAM)) {
    const { preset, ...layout } = helper.resolveStyle({ upstream: UPSTREAM }, style.name);
    assert.deepEqual(layout, style);
    // The shadcn preset a project of this style is created with.
    assert.equal(preset, style.name);
  }
  assert.equal(helper.resolveStyle({ upstream: UPSTREAM }).name, "nova");
  assert.equal(helper.resolveStyle({ upstream: UPSTREAM }, "base-rhea").name, "rhea");
  assert.throws(() => helper.resolveStyle({ upstream: UPSTREAM }, "unlisted"), /Unknown style "unlisted".*nova, rhea/);
});
