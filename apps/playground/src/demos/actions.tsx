import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { Badge as TidyBadge } from "../../../../registry/ui/badge";
import { Button as TidyButton } from "../../../../registry/ui/button";
import { ButtonGroup as TidyButtonGroup } from "../../../../registry/ui/button-group";
import { Kbd as TidyKbd, KbdGroup as TidyKbdGroup } from "../../../../registry/ui/kbd";
import { Separator as TidySeparator } from "../../../../registry/ui/separator";
import { Spinner as TidySpinner } from "../../../../registry/ui/spinner";
import { Toggle as TidyToggle } from "../../../../registry/ui/toggle";
import {
  ToggleGroup as TidyToggleGroup,
  ToggleGroupItem as TidyToggleGroupItem,
} from "../../../../registry/ui/toggle-group";
import { Badge as UpstreamBadge } from "../upstream/badge";
import { Button as UpstreamButton } from "../upstream/button";
import { ButtonGroup as UpstreamButtonGroup } from "../upstream/button-group";
import { Kbd as UpstreamKbd, KbdGroup as UpstreamKbdGroup } from "../upstream/kbd";
import { Separator as UpstreamSeparator } from "../upstream/separator";
import { Spinner as UpstreamSpinner } from "../upstream/spinner";
import { Toggle as UpstreamToggle } from "../upstream/toggle";
import {
  ToggleGroup as UpstreamToggleGroup,
  ToggleGroupItem as UpstreamToggleGroupItem,
} from "../upstream/toggle-group";
import { getComponentCategory } from "./categories";
import type { ComponentDemo } from "./types";

const BUTTON_VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const;

const BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const;

const BADGE_VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const;

export const ACTION_DEMOS: ComponentDemo[] = [
  {
    name: "button",
    title: "Button",
    category: getComponentCategory("button"),
    renderUpstream: () => (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {BUTTON_VARIANTS.map((v) => (
            <UpstreamButton key={v} variant={v}>
              {v}
            </UpstreamButton>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {BUTTON_SIZES.map((s) => (
            <UpstreamButton key={s} size={s} variant="outline">
              size={s}
            </UpstreamButton>
          ))}
        </div>
      </div>
    ),
    renderTidy: () => (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {BUTTON_VARIANTS.map((v) => (
            <TidyButton key={v} variant={v}>
              {v}
            </TidyButton>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {BUTTON_SIZES.map((s) => (
            <TidyButton key={s} size={s} variant="outline">
              size={s}
            </TidyButton>
          ))}
        </div>
      </div>
    ),
    tidyExtras: () => (
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
        <TidyButton className="bg-blue-600 text-white hover:bg-blue-700">
          Utility Override
        </TidyButton>
        <button type="button" className="tcn-btn tcn-btn-danger tcn-btn-md">
          .tcn-btn-danger alias
        </button>
      </div>
    ),
  },
  {
    name: "button-group",
    title: "Button Group",
    category: getComponentCategory("button-group"),
    renderUpstream: () => (
      <UpstreamButtonGroup>
        <UpstreamButton variant="outline">Left</UpstreamButton>
        <UpstreamButton variant="outline">Center</UpstreamButton>
        <UpstreamButton variant="outline">Right</UpstreamButton>
      </UpstreamButtonGroup>
    ),
    renderTidy: () => (
      <TidyButtonGroup>
        <TidyButton variant="outline">Left</TidyButton>
        <TidyButton variant="outline">Center</TidyButton>
        <TidyButton variant="outline">Right</TidyButton>
      </TidyButtonGroup>
    ),
  },
  {
    name: "badge",
    title: "Badge",
    category: getComponentCategory("badge"),
    renderUpstream: () => (
      <div className="flex flex-wrap gap-2">
        {BADGE_VARIANTS.map((v) => (
          <UpstreamBadge key={v} variant={v}>
            {v}
          </UpstreamBadge>
        ))}
      </div>
    ),
    renderTidy: () => (
      <div className="flex flex-wrap gap-2">
        {BADGE_VARIANTS.map((v) => (
          <TidyBadge key={v} variant={v}>
            {v}
          </TidyBadge>
        ))}
      </div>
    ),
  },
  {
    name: "toggle",
    title: "Toggle",
    category: getComponentCategory("toggle"),
    renderUpstream: () => (
      <div className="flex items-center gap-2">
        <UpstreamToggle aria-label="Toggle bold">
          <BoldIcon />
        </UpstreamToggle>
        <UpstreamToggle variant="outline" defaultPressed aria-label="Toggle italic">
          <ItalicIcon />
          Italic
        </UpstreamToggle>
      </div>
    ),
    renderTidy: () => (
      <div className="flex items-center gap-2">
        <TidyToggle aria-label="Toggle bold">
          <BoldIcon />
        </TidyToggle>
        <TidyToggle variant="outline" defaultPressed aria-label="Toggle italic">
          <ItalicIcon />
          Italic
        </TidyToggle>
      </div>
    ),
  },
  {
    name: "toggle-group",
    title: "Toggle Group",
    category: getComponentCategory("toggle-group"),
    renderUpstream: () => (
      <UpstreamToggleGroup variant="outline" defaultValue={["bold"]}>
        <UpstreamToggleGroupItem value="bold" aria-label="Bold">
          <BoldIcon />
        </UpstreamToggleGroupItem>
        <UpstreamToggleGroupItem value="italic" aria-label="Italic">
          <ItalicIcon />
        </UpstreamToggleGroupItem>
        <UpstreamToggleGroupItem value="underline" aria-label="Underline">
          <UnderlineIcon />
        </UpstreamToggleGroupItem>
      </UpstreamToggleGroup>
    ),
    renderTidy: () => (
      <TidyToggleGroup variant="outline" defaultValue={["bold"]}>
        <TidyToggleGroupItem value="bold" aria-label="Bold">
          <BoldIcon />
        </TidyToggleGroupItem>
        <TidyToggleGroupItem value="italic" aria-label="Italic">
          <ItalicIcon />
        </TidyToggleGroupItem>
        <TidyToggleGroupItem value="underline" aria-label="Underline">
          <UnderlineIcon />
        </TidyToggleGroupItem>
      </TidyToggleGroup>
    ),
  },
  {
    name: "kbd",
    title: "Kbd",
    category: getComponentCategory("kbd"),
    renderUpstream: () => (
      <div className="flex items-center gap-3">
        <UpstreamKbdGroup>
          <UpstreamKbd>⌘</UpstreamKbd>
          <UpstreamKbd>K</UpstreamKbd>
        </UpstreamKbdGroup>
        <UpstreamKbd>Esc</UpstreamKbd>
      </div>
    ),
    renderTidy: () => (
      <div className="flex items-center gap-3">
        <TidyKbdGroup>
          <TidyKbd>⌘</TidyKbd>
          <TidyKbd>K</TidyKbd>
        </TidyKbdGroup>
        <TidyKbd>Esc</TidyKbd>
      </div>
    ),
  },
  {
    name: "spinner",
    title: "Spinner",
    category: getComponentCategory("spinner"),
    renderUpstream: () => (
      <div className="flex items-center gap-3 text-sm">
        <UpstreamSpinner />
        <span>Loading data...</span>
      </div>
    ),
    renderTidy: () => (
      <div className="flex items-center gap-3 text-sm">
        <TidySpinner />
        <span>Loading data...</span>
      </div>
    ),
  },
  {
    name: "separator",
    title: "Separator",
    category: getComponentCategory("separator"),
    renderUpstream: () => (
      <div className="space-y-2 text-sm">
        <div>Tidycn Base UI</div>
        <UpstreamSeparator />
        <div className="flex h-5 items-center gap-3">
          <span>Docs</span>
          <UpstreamSeparator orientation="vertical" />
          <span>Registry</span>
          <UpstreamSeparator orientation="vertical" />
          <span>GitHub</span>
        </div>
      </div>
    ),
    renderTidy: () => (
      <div className="space-y-2 text-sm">
        <div>Tidycn Base UI</div>
        <TidySeparator />
        <div className="flex h-5 items-center gap-3">
          <span>Docs</span>
          <TidySeparator orientation="vertical" />
          <span>Registry</span>
          <TidySeparator orientation="vertical" />
          <span>GitHub</span>
        </div>
      </div>
    ),
  },
];
