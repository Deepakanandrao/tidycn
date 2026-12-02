import type { ReactNode } from "react";

export type DemoCategory =
  | "Actions"
  | "Forms"
  | "Layout & Display"
  | "Overlays & Navigation";

export interface ComponentDemo {
  name: string;
  title: string;
  category: DemoCategory;
  renderUpstream: () => ReactNode;
  renderTidy: () => ReactNode;
}
