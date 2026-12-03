/**
 * Upstream sizes icons with selectors that read another element's class
 * attribute:
 *
 *   [&_svg:not([class*='size-'])]:size-4
 *
 * "Every icon in here gets this size, unless it has a size utility of its
 * own." Once an icon's `size-4` has moved into `.tcn-spinner`, its class
 * attribute no longer contains "size-", and a small button would shrink the
 * spinner that upstream leaves alone.
 *
 * An element that loses such a utility from its markup therefore gets a marker
 * class without styles (`tcn-size-set`). It contains the text the selector
 * looks for, so the selector gives the same answer as it does upstream.
 */
export interface ClassProbe {
  /** The elements the selector looks at: "svg", or a data-slot test such as "[data-slot=select-trigger]". */
  target: string;
  /** The text it looks for in the class attribute, for example "size-". */
  substring: string;
}

export interface ProbedElement {
  tagName: string;
  dataSlot: string | null;
}

const PROBE = /(svg|\[data-slot=[a-z0-9-]+\]):not\(\[class\*=['"]?([^'"\]]+)['"]?\]\)/g;
const ANY_CLASS_TEST = /\[class[*^$~|]?=/g;

/**
 * Finds the class-attribute tests in a source text. `unparsed` counts tests
 * written in a form this module does not understand; the caller reports them,
 * because an unhandled test can make Tidycn render differently from upstream.
 */
export function findClassProbes(source: string): { probes: ClassProbe[]; unparsed: number } {
  const probes: ClassProbe[] = [];
  let parsed = 0;
  for (const match of source.matchAll(PROBE)) {
    parsed++;
    const probe = { target: match[1], substring: match[2] };
    if (!probes.some((known) => known.target === probe.target && known.substring === probe.substring)) {
      probes.push(probe);
    }
  }
  const total = [...source.matchAll(ANY_CLASS_TEST)].length;
  return { probes, unparsed: total - parsed };
}

/** "tcn" + "size-" -> "tcn-size-set". The marker must contain the probed text. */
export function probeMarker(prefix: string, probe: ClassProbe): string {
  return `${prefix}-${probe.substring}${probe.substring.endsWith("-") ? "" : "-"}set`;
}

function matchesTarget(element: ProbedElement, probe: ClassProbe): boolean {
  if (probe.target === "svg") {
    return element.tagName === "svg" || /Icon$/.test(element.tagName);
  }
  return element.dataSlot !== null && probe.target === `[data-slot=${element.dataSlot}]`;
}

/**
 * Marker classes for an element whose `movedTokens` leave the markup. Upstream's
 * test looks at the whole class attribute, so a match anywhere in a token
 * counts, variants included.
 */
export function probeMarkersFor(
  prefix: string,
  element: ProbedElement,
  movedTokens: string[],
  probes: ClassProbe[]
): string[] {
  const markers: string[] = [];
  for (const probe of probes) {
    if (!matchesTarget(element, probe)) continue;
    if (!movedTokens.some((token) => token.includes(probe.substring))) continue;
    const marker = probeMarker(prefix, probe);
    if (!markers.includes(marker)) markers.push(marker);
  }
  return markers;
}
