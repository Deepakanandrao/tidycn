import tidyInputCss from "../../../../registry/styles/input.css?raw";
import tidyInputSource from "../../../../registry/ui/input.tsx?raw";
import upstreamButtonSource from "../upstream/button.tsx?raw";
import upstreamInputSource from "../upstream/input.tsx?raw";

// The home page story shows the real input component before and after, read
// from the files themselves, so the example and its numbers follow upstream.

/** The class list an element passes to cn(), as written in the source. */
function classString(source: string): string {
  return /cn\(\s*"([^"]*)"/.exec(source)?.[1] ?? "";
}

export const UPSTREAM_INPUT_SOURCE = upstreamInputSource.trim();
export const TIDYCN_INPUT_SOURCE = tidyInputSource.trim();
export const TIDYCN_INPUT_CSS = tidyInputCss.trim();

export const UPSTREAM_INPUT_CLASS_STRING = classString(upstreamInputSource);
export const TIDYCN_INPUT_CLASS_STRING = classString(tidyInputSource);
export const UPSTREAM_INPUT_UTILITY_COUNT = UPSTREAM_INPUT_CLASS_STRING.split(/\s+/).filter(
  Boolean
).length;

// One class from upstream's secondary button. The story quotes it only while
// upstream still contains it.
const ARBITRARY_VALUE_CLASS =
  "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]";
export const UPSTREAM_ARBITRARY_VALUE_CLASS = upstreamButtonSource.includes(ARBITRARY_VALUE_CLASS)
  ? ARBITRARY_VALUE_CLASS
  : null;
