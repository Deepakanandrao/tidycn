export type ComponentCategory =
  | "Actions & Controls"
  | "Forms & Inputs"
  | "Layout & Surfaces"
  | "Data Display"
  | "Feedback & Status"
  | "Navigation"
  | "Overlays & Menus"
  | "AI & Messaging";

export interface CategoryGroup {
  id: ComponentCategory;
  description: string;
  components: string[];
}

export const COMPONENT_GROUPS: CategoryGroup[] = [
  {
    id: "Actions & Controls",
    description: "Buttons, toggles, and keyboard triggers",
    components: ["button", "button-group", "toggle", "toggle-group", "kbd"],
  },
  {
    id: "Forms & Inputs",
    description: "Text inputs, selectors, checks, and fields",
    components: [
      "input",
      "input-group",
      "input-otp",
      "textarea",
      "label",
      "field",
      "checkbox",
      "switch",
      "radio-group",
      "select",
      "native-select",
      "combobox",
      "slider",
      "calendar",
    ],
  },
  {
    id: "Layout & Surfaces",
    description: "Cards, disclosure panels, scrolling, and shell layout",
    components: [
      "card",
      "accordion",
      "collapsible",
      "separator",
      "scroll-area",
      "resizable",
      "aspect-ratio",
      "direction",
      "sidebar",
    ],
  },
  {
    id: "Data Display",
    description: "Tables, charts, badges, avatars, and media",
    components: [
      "avatar",
      "badge",
      "table",
      "chart",
      "carousel",
      "empty",
      "item",
      "code-block",
    ],
  },
  {
    id: "Feedback & Status",
    description: "Alerts, progress bars, loaders, and toasts",
    components: ["alert", "progress", "skeleton", "spinner", "sonner", "toast"],
  },
  {
    id: "Navigation",
    description: "Tabs, breadcrumbs, pagination, and command palettes",
    components: [
      "tabs",
      "breadcrumb",
      "pagination",
      "navigation-menu",
      "menubar",
      "command",
    ],
  },
  {
    id: "Overlays & Menus",
    description: "Modals, drawers, sheets, popovers, and menus",
    components: [
      "dialog",
      "alert-dialog",
      "sheet",
      "drawer",
      "popover",
      "tooltip",
      "hover-card",
      "dropdown-menu",
      "context-menu",
    ],
  },
  {
    id: "AI & Messaging",
    description: "Chat bubbles, messages, traces, and questionnaires",
    components: [
      "message",
      "message-scroller",
      "bubble",
      "attachment",
      "marker",
      "trace",
      "questionnaire",
    ],
  },
];

export const CATEGORY_BY_COMPONENT: Record<string, ComponentCategory> =
  Object.fromEntries(
    COMPONENT_GROUPS.flatMap((group) =>
      group.components.map((name) => [name, group.id])
    )
  );

export function getComponentCategory(name: string): ComponentCategory {
  return CATEGORY_BY_COMPONENT[name] ?? "Layout & Surfaces";
}
