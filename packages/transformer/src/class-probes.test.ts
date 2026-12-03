import assert from "node:assert/strict";
import { test } from "node:test";
import { findClassProbes, probeMarker, probeMarkersFor } from "./class-probes.js";

const SIZE = { target: "svg", substring: "size-" };
const WIDTH = { target: "[data-slot=select-trigger]", substring: "w-" };

test("finds the class tests upstream uses", () => {
  const source = `
    "inline-flex [&_svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:size-3"
    "*:[svg:not([class*='size-'])]:size-4"
    "[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit"`;
  assert.deepEqual(findClassProbes(source), { probes: [SIZE, WIDTH], unparsed: 0 });
});

test("counts class tests it cannot read", () => {
  assert.equal(findClassProbes(`"[&_[class^='text-']]:hidden"`).unparsed, 1);
  assert.equal(findClassProbes(`"[&_span:not([class*='size-'])]:size-4"`).unparsed, 1);
});

test("the marker contains the text the selector looks for", () => {
  assert.equal(probeMarker("tcn", SIZE), "tcn-size-set");
  assert.ok(probeMarker("tcn", SIZE).includes(SIZE.substring));
  assert.ok(probeMarker("tcn", WIDTH).includes(WIDTH.substring));
});

test("an icon that loses its size utility gets the marker", () => {
  const spinner = { tagName: "Loader2Icon", dataSlot: "spinner" };
  assert.deepEqual(probeMarkersFor("tcn", spinner, ["size-4", "animate-spin"], [SIZE, WIDTH]), ["tcn-size-set"]);
  assert.deepEqual(probeMarkersFor("tcn", { tagName: "svg", dataSlot: null }, ["group-data-[size=xs]/a:size-3"], [SIZE]), ["tcn-size-set"]);
});

test("an icon without a size utility gets none, so its parent still sizes it", () => {
  const chevron = { tagName: "ChevronDownIcon", dataSlot: "accordion-trigger-icon" };
  assert.deepEqual(probeMarkersFor("tcn", chevron, ["pointer-events-none", "shrink-0"], [SIZE]), []);
});

test("other elements are not marked", () => {
  const button = { tagName: "button", dataSlot: "button" };
  assert.deepEqual(probeMarkersFor("tcn", button, ["size-8"], [SIZE, WIDTH]), []);
  const trigger = { tagName: "SelectPrimitive.Trigger", dataSlot: "select-trigger" };
  assert.deepEqual(probeMarkersFor("tcn", trigger, ["flex", "w-fit"], [SIZE, WIDTH]), ["tcn-w-set"]);
});
