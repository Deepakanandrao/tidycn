import { ACTION_DEMOS } from "./actions";
import { FORM_DEMOS } from "./forms";
import { LAYOUT_DEMOS } from "./layout";
import { MESSAGING_DEMOS } from "./messaging";
import { OVERLAY_DEMOS } from "./overlays";
import type { ComponentDemo } from "./types";

export const ALL_DEMOS: ComponentDemo[] = [
  ...ACTION_DEMOS,
  ...FORM_DEMOS,
  ...LAYOUT_DEMOS,
  ...OVERLAY_DEMOS,
  ...MESSAGING_DEMOS,
];

export const DEMOS_BY_NAME: Record<string, ComponentDemo> = Object.fromEntries(
  ALL_DEMOS.map((demo) => [demo.name, demo])
);

export {
  CATEGORY_BY_COMPONENT,
  COMPONENT_GROUPS,
  getComponentCategory,
  type CategoryGroup,
  type ComponentCategory,
} from "./categories";
export type { ComponentDemo, DemoCategory } from "./types";
