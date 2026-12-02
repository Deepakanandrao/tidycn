import { ACTION_DEMOS } from "./actions";
import { FORM_DEMOS } from "./forms";
import { LAYOUT_DEMOS } from "./layout";
import { OVERLAY_DEMOS } from "./overlays";
import type { ComponentDemo } from "./types";

export const ALL_DEMOS: ComponentDemo[] = [
  ...ACTION_DEMOS,
  ...FORM_DEMOS,
  ...LAYOUT_DEMOS,
  ...OVERLAY_DEMOS,
];

export const DEMOS_BY_NAME: Record<string, ComponentDemo> = Object.fromEntries(
  ALL_DEMOS.map((demo) => [demo.name, demo])
);

export type { ComponentDemo, DemoCategory } from "./types";
