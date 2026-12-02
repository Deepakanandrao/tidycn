import type { ReactNode } from "react";
import type { ComponentCategory } from "./categories";

export type DemoCategory = ComponentCategory;

export interface ComponentDemo {
  name: string;
  title: string;
  category: ComponentCategory;
  renderUpstream: () => ReactNode;
  renderTidy: () => ReactNode;
}
