/**
 * Comparison stage used by scripts/compare-styles.mjs (development server only;
 * it is not part of the production build).
 *
 *   /compare.html?demo=<name>&side=upstream|tidy&theme=light|dark
 *
 * Renders one side of one demo on its own, so the driver can read computed
 * styles, force hover/focus states and open overlays without the other side
 * interfering.
 */
import { createRoot } from "react-dom/client";
import { ALL_DEMOS, DEMOS_BY_NAME } from "../demos";
import "../index.css";

declare global {
  interface Window {
    __TIDYCN_DEMOS__: string[];
    __TIDYCN_READY__: boolean;
  }
}

const params = new URLSearchParams(window.location.search);
const demo = DEMOS_BY_NAME[params.get("demo") ?? ""];
const side = params.get("side") === "tidy" ? "tidy" : "upstream";

document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
window.__TIDYCN_DEMOS__ = ALL_DEMOS.map((entry) => entry.name);

// Parts of a demo that exist on one side only (for example the alias showcase
// on the Tidycn side) are marked data-compare-skip and left out of the comparison.
const skipStyle = document.createElement("style");
skipStyle.textContent = "[data-compare-skip]{display:none!important}";
document.head.appendChild(skipStyle);

function Stage() {
  if (!demo) {
    return <p id="stage-missing">No demo named “{params.get("demo")}”.</p>;
  }
  return (
    <div id="stage" className="w-[720px] bg-background p-5 text-foreground">
      {side === "tidy" ? demo.renderTidy() : demo.renderUpstream()}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Stage />);
requestAnimationFrame(() => {
  window.__TIDYCN_READY__ = true;
});
