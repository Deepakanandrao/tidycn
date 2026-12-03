import { ACTION_DEMOS } from "./actions";
import { FORM_DEMOS } from "./forms";
import { LAYOUT_DEMOS } from "./layout";
import { MESSAGING_DEMOS } from "./messaging";
import { MORE_FORMS_DEMOS } from "./more-forms";
import { MORE_LAYOUT_DEMOS } from "./more-layout";
import { MORE_MESSAGING_DEMOS } from "./more-messaging";
import { MORE_OVERLAYS_DEMOS } from "./more-overlays";
import { withMoreVariants } from "./more-variants";
import { OVERLAY_DEMOS } from "./overlays";
import type { ComponentDemo } from "./types";

export const ALL_DEMOS: ComponentDemo[] = withMoreVariants([
  ...ACTION_DEMOS,
  ...FORM_DEMOS,
  ...LAYOUT_DEMOS,
  ...OVERLAY_DEMOS,
  ...MESSAGING_DEMOS,
  ...MORE_FORMS_DEMOS,
  ...MORE_LAYOUT_DEMOS,
  ...MORE_OVERLAYS_DEMOS,
  ...MORE_MESSAGING_DEMOS,
]);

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
export { demoPair } from "./types";
export type { ComponentDemo, DemoCategory } from "./types";
