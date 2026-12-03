import type { ReactNode } from "react";
import { getComponentCategory, type ComponentCategory } from "./categories";

export type DemoCategory = ComponentCategory;

export interface ComponentDemo {
  name: string;
  title: string;
  category: ComponentCategory;
  renderUpstream: () => ReactNode;
  renderTidy: () => ReactNode;
  /**
   * Shown under the Tidycn side only (for example raw `.tcn-*` class usage).
   * Kept apart from `renderTidy` so both sides render the same tree and
   * `pnpm run test:compare` can diff them element by element.
   */
  tidyExtras?: () => ReactNode;
}

/**
 * Builds a demo from one render function that receives the component modules,
 * so the upstream and Tidycn sides cannot drift apart.
 *
 *   demoPair("label", "Label", { label: UpstreamLabel }, { label: TidyLabel },
 *     (ui) => <ui.label.Label>Email</ui.label.Label>)
 *
 * `upstream` and `tidy` are objects of `import * as` module namespaces with the
 * same keys. The render function must be deterministic: no timers, random
 * values, dates or network.
 */
export function demoPair<Modules>(
  name: string,
  title: string,
  upstream: Modules,
  tidy: Modules,
  render: (ui: Modules, side: "upstream" | "tidy") => ReactNode
): ComponentDemo {
  return {
    name,
    title,
    category: getComponentCategory(name),
    renderUpstream: () => render(upstream, "upstream"),
    renderTidy: () => render(tidy, "tidy"),
  };
}
