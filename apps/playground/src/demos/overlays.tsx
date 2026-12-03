import { AlertCircleIcon } from "lucide-react";
import {
  Alert as TidyAlert,
  AlertDescription as TidyAlertDescription,
  AlertTitle as TidyAlertTitle,
} from "../../../../registry/ui/alert";
import {
  AlertDialog as TidyAlertDialog,
  AlertDialogAction as TidyAlertDialogAction,
  AlertDialogCancel as TidyAlertDialogCancel,
  AlertDialogContent as TidyAlertDialogContent,
  AlertDialogDescription as TidyAlertDialogDescription,
  AlertDialogFooter as TidyAlertDialogFooter,
  AlertDialogHeader as TidyAlertDialogHeader,
  AlertDialogTitle as TidyAlertDialogTitle,
  AlertDialogTrigger as TidyAlertDialogTrigger,
} from "../../../../registry/ui/alert-dialog";
import { Button as TidyButton } from "../../../../registry/ui/button";
import {
  Dialog as TidyDialog,
  DialogContent as TidyDialogContent,
  DialogDescription as TidyDialogDescription,
  DialogFooter as TidyDialogFooter,
  DialogHeader as TidyDialogHeader,
  DialogTitle as TidyDialogTitle,
  DialogTrigger as TidyDialogTrigger,
} from "../../../../registry/ui/dialog";
import {
  DropdownMenu as TidyDropdownMenu,
  DropdownMenuContent as TidyDropdownMenuContent,
  DropdownMenuItem as TidyDropdownMenuItem,
  DropdownMenuSeparator as TidyDropdownMenuSeparator,
  DropdownMenuTrigger as TidyDropdownMenuTrigger,
} from "../../../../registry/ui/dropdown-menu";
import {
  HoverCard as TidyHoverCard,
  HoverCardContent as TidyHoverCardContent,
  HoverCardTrigger as TidyHoverCardTrigger,
} from "../../../../registry/ui/hover-card";
import {
  Popover as TidyPopover,
  PopoverContent as TidyPopoverContent,
  PopoverDescription as TidyPopoverDescription,
  PopoverHeader as TidyPopoverHeader,
  PopoverTitle as TidyPopoverTitle,
  PopoverTrigger as TidyPopoverTrigger,
} from "../../../../registry/ui/popover";
import {
  Sheet as TidySheet,
  SheetContent as TidySheetContent,
  SheetDescription as TidySheetDescription,
  SheetHeader as TidySheetHeader,
  SheetTitle as TidySheetTitle,
  SheetTrigger as TidySheetTrigger,
} from "../../../../registry/ui/sheet";
import {
  Tabs as TidyTabs,
  TabsContent as TidyTabsContent,
  TabsList as TidyTabsList,
  TabsTrigger as TidyTabsTrigger,
} from "../../../../registry/ui/tabs";
import {
  Tooltip as TidyTooltip,
  TooltipContent as TidyTooltipContent,
  TooltipProvider as TidyTooltipProvider,
  TooltipTrigger as TidyTooltipTrigger,
} from "../../../../registry/ui/tooltip";
import {
  Alert as UpstreamAlert,
  AlertDescription as UpstreamAlertDescription,
  AlertTitle as UpstreamAlertTitle,
} from "../upstream/alert";
import {
  AlertDialog as UpstreamAlertDialog,
  AlertDialogAction as UpstreamAlertDialogAction,
  AlertDialogCancel as UpstreamAlertDialogCancel,
  AlertDialogContent as UpstreamAlertDialogContent,
  AlertDialogDescription as UpstreamAlertDialogDescription,
  AlertDialogFooter as UpstreamAlertDialogFooter,
  AlertDialogHeader as UpstreamAlertDialogHeader,
  AlertDialogTitle as UpstreamAlertDialogTitle,
  AlertDialogTrigger as UpstreamAlertDialogTrigger,
} from "../upstream/alert-dialog";
import { Button as UpstreamButton } from "../upstream/button";
import {
  Dialog as UpstreamDialog,
  DialogContent as UpstreamDialogContent,
  DialogDescription as UpstreamDialogDescription,
  DialogFooter as UpstreamDialogFooter,
  DialogHeader as UpstreamDialogHeader,
  DialogTitle as UpstreamDialogTitle,
  DialogTrigger as UpstreamDialogTrigger,
} from "../upstream/dialog";
import {
  DropdownMenu as UpstreamDropdownMenu,
  DropdownMenuContent as UpstreamDropdownMenuContent,
  DropdownMenuItem as UpstreamDropdownMenuItem,
  DropdownMenuSeparator as UpstreamDropdownMenuSeparator,
  DropdownMenuTrigger as UpstreamDropdownMenuTrigger,
} from "../upstream/dropdown-menu";
import {
  HoverCard as UpstreamHoverCard,
  HoverCardContent as UpstreamHoverCardContent,
  HoverCardTrigger as UpstreamHoverCardTrigger,
} from "../upstream/hover-card";
import {
  Popover as UpstreamPopover,
  PopoverContent as UpstreamPopoverContent,
  PopoverDescription as UpstreamPopoverDescription,
  PopoverHeader as UpstreamPopoverHeader,
  PopoverTitle as UpstreamPopoverTitle,
  PopoverTrigger as UpstreamPopoverTrigger,
} from "../upstream/popover";
import {
  Sheet as UpstreamSheet,
  SheetContent as UpstreamSheetContent,
  SheetDescription as UpstreamSheetDescription,
  SheetHeader as UpstreamSheetHeader,
  SheetTitle as UpstreamSheetTitle,
  SheetTrigger as UpstreamSheetTrigger,
} from "../upstream/sheet";
import {
  Tabs as UpstreamTabs,
  TabsContent as UpstreamTabsContent,
  TabsList as UpstreamTabsList,
  TabsTrigger as UpstreamTabsTrigger,
} from "../upstream/tabs";
import {
  Tooltip as UpstreamTooltip,
  TooltipContent as UpstreamTooltipContent,
  TooltipProvider as UpstreamTooltipProvider,
  TooltipTrigger as UpstreamTooltipTrigger,
} from "../upstream/tooltip";
import { getComponentCategory } from "./categories";
import type { ComponentDemo } from "./types";

export const OVERLAY_DEMOS: ComponentDemo[] = [
  {
    name: "alert",
    title: "Alert",
    category: getComponentCategory("alert"),
    renderUpstream: () => (
      <div className="space-y-3">
        <UpstreamAlert>
          <AlertCircleIcon />
          <UpstreamAlertTitle>Heads up!</UpstreamAlertTitle>
          <UpstreamAlertDescription>Upstream Base UI alert banner.</UpstreamAlertDescription>
        </UpstreamAlert>
        <UpstreamAlert variant="destructive">
          <AlertCircleIcon />
          <UpstreamAlertTitle>Error</UpstreamAlertTitle>
          <UpstreamAlertDescription>Action could not complete.</UpstreamAlertDescription>
        </UpstreamAlert>
      </div>
    ),
    renderTidy: () => (
      <div className="space-y-3">
        <TidyAlert>
          <AlertCircleIcon />
          <TidyAlertTitle>Heads up!</TidyAlertTitle>
          <TidyAlertDescription>Tidycn alert banner.</TidyAlertDescription>
        </TidyAlert>
        <TidyAlert variant="destructive">
          <AlertCircleIcon />
          <TidyAlertTitle>Error</TidyAlertTitle>
          <TidyAlertDescription>Action could not complete.</TidyAlertDescription>
        </TidyAlert>
      </div>
    ),
  },
  {
    name: "tabs",
    title: "Tabs",
    category: getComponentCategory("tabs"),
    renderUpstream: () => (
      <UpstreamTabs defaultValue="account">
        <UpstreamTabsList>
          <UpstreamTabsTrigger value="account">Account</UpstreamTabsTrigger>
          <UpstreamTabsTrigger value="password">Password</UpstreamTabsTrigger>
        </UpstreamTabsList>
        <UpstreamTabsContent value="account" className="pt-2">
          Upstream account settings panel.
        </UpstreamTabsContent>
        <UpstreamTabsContent value="password" className="pt-2">
          Upstream password settings panel.
        </UpstreamTabsContent>
      </UpstreamTabs>
    ),
    renderTidy: () => (
      <TidyTabs defaultValue="account">
        <TidyTabsList>
          <TidyTabsTrigger value="account">Account</TidyTabsTrigger>
          <TidyTabsTrigger value="password">Password</TidyTabsTrigger>
        </TidyTabsList>
        <TidyTabsContent value="account" className="pt-2">
          Tidycn account settings panel.
        </TidyTabsContent>
        <TidyTabsContent value="password" className="pt-2">
          Tidycn password settings panel.
        </TidyTabsContent>
      </TidyTabs>
    ),
  },
  {
    name: "dialog",
    title: "Dialog",
    category: getComponentCategory("dialog"),
    renderUpstream: () => (
      <UpstreamDialog>
        <UpstreamDialogTrigger render={<UpstreamButton variant="outline" />}>
          Open Upstream Dialog
        </UpstreamDialogTrigger>
        <UpstreamDialogContent>
          <UpstreamDialogHeader>
            <UpstreamDialogTitle>Upstream Dialog</UpstreamDialogTitle>
            <UpstreamDialogDescription>
              Rendered with Base UI Dialog primitives.
            </UpstreamDialogDescription>
          </UpstreamDialogHeader>
          <UpstreamDialogFooter showCloseButton />
        </UpstreamDialogContent>
      </UpstreamDialog>
    ),
    renderTidy: () => (
      <TidyDialog>
        <TidyDialogTrigger render={<TidyButton variant="outline" />}>
          Open Tidycn Dialog
        </TidyDialogTrigger>
        <TidyDialogContent>
          <TidyDialogHeader>
            <TidyDialogTitle>Tidycn Dialog</TidyDialogTitle>
            <TidyDialogDescription>
              Rendered with .tcn-modal-* classes and Base UI primitives.
            </TidyDialogDescription>
          </TidyDialogHeader>
          <TidyDialogFooter showCloseButton />
        </TidyDialogContent>
      </TidyDialog>
    ),
  },
  {
    name: "alert-dialog",
    title: "Alert Dialog",
    category: getComponentCategory("alert-dialog"),
    renderUpstream: () => (
      <UpstreamAlertDialog>
        <UpstreamAlertDialogTrigger render={<UpstreamButton variant="destructive" />}>
          Delete Item
        </UpstreamAlertDialogTrigger>
        <UpstreamAlertDialogContent>
          <UpstreamAlertDialogHeader>
            <UpstreamAlertDialogTitle>Are you sure?</UpstreamAlertDialogTitle>
            <UpstreamAlertDialogDescription>
              This action cannot be undone.
            </UpstreamAlertDialogDescription>
          </UpstreamAlertDialogHeader>
          <UpstreamAlertDialogFooter>
            <UpstreamAlertDialogCancel>Cancel</UpstreamAlertDialogCancel>
            <UpstreamAlertDialogAction>Continue</UpstreamAlertDialogAction>
          </UpstreamAlertDialogFooter>
        </UpstreamAlertDialogContent>
      </UpstreamAlertDialog>
    ),
    renderTidy: () => (
      <TidyAlertDialog>
        <TidyAlertDialogTrigger render={<TidyButton variant="destructive" />}>
          Delete Item
        </TidyAlertDialogTrigger>
        <TidyAlertDialogContent>
          <TidyAlertDialogHeader>
            <TidyAlertDialogTitle>Are you sure?</TidyAlertDialogTitle>
            <TidyAlertDialogDescription>
              This action cannot be undone.
            </TidyAlertDialogDescription>
          </TidyAlertDialogHeader>
          <TidyAlertDialogFooter>
            <TidyAlertDialogCancel>Cancel</TidyAlertDialogCancel>
            <TidyAlertDialogAction>Continue</TidyAlertDialogAction>
          </TidyAlertDialogFooter>
        </TidyAlertDialogContent>
      </TidyAlertDialog>
    ),
  },
  {
    name: "sheet",
    title: "Sheet (Offcanvas)",
    category: getComponentCategory("sheet"),
    renderUpstream: () => (
      <UpstreamSheet>
        <UpstreamSheetTrigger render={<UpstreamButton variant="outline" />}>
          Open Upstream Sheet
        </UpstreamSheetTrigger>
        <UpstreamSheetContent>
          <UpstreamSheetHeader>
            <UpstreamSheetTitle>Upstream Sheet</UpstreamSheetTitle>
            <UpstreamSheetDescription>Side drawer using Base UI Dialog.</UpstreamSheetDescription>
          </UpstreamSheetHeader>
        </UpstreamSheetContent>
      </UpstreamSheet>
    ),
    renderTidy: () => (
      <TidySheet>
        <TidySheetTrigger render={<TidyButton variant="outline" />}>
          Open Tidycn Sheet
        </TidySheetTrigger>
        <TidySheetContent>
          <TidySheetHeader>
            <TidySheetTitle>Tidycn Sheet</TidySheetTitle>
            <TidySheetDescription>
              Styled via .tcn-offcanvas (.tcn-sheet-content alias).
            </TidySheetDescription>
          </TidySheetHeader>
        </TidySheetContent>
      </TidySheet>
    ),
  },
  {
    name: "popover",
    title: "Popover",
    category: getComponentCategory("popover"),
    renderUpstream: () => (
      <UpstreamPopover>
        <UpstreamPopoverTrigger render={<UpstreamButton variant="outline" />}>
          Open Popover
        </UpstreamPopoverTrigger>
        <UpstreamPopoverContent>
          <UpstreamPopoverHeader>
            <UpstreamPopoverTitle>Popover Title</UpstreamPopoverTitle>
            <UpstreamPopoverDescription>
              Anchored floating panel from Base UI.
            </UpstreamPopoverDescription>
          </UpstreamPopoverHeader>
        </UpstreamPopoverContent>
      </UpstreamPopover>
    ),
    renderTidy: () => (
      <TidyPopover>
        <TidyPopoverTrigger render={<TidyButton variant="outline" />}>
          Open Popover
        </TidyPopoverTrigger>
        <TidyPopoverContent>
          <TidyPopoverHeader>
            <TidyPopoverTitle>Popover Title</TidyPopoverTitle>
            <TidyPopoverDescription>
              Styled via .tcn-popover and .tcn-popover-header.
            </TidyPopoverDescription>
          </TidyPopoverHeader>
        </TidyPopoverContent>
      </TidyPopover>
    ),
  },
  {
    name: "tooltip",
    title: "Tooltip",
    category: getComponentCategory("tooltip"),
    renderUpstream: () => (
      <UpstreamTooltipProvider>
        <UpstreamTooltip>
          <UpstreamTooltipTrigger render={<UpstreamButton variant="outline" />}>
            Hover for Tooltip
          </UpstreamTooltipTrigger>
          <UpstreamTooltipContent>Upstream Base UI tooltip</UpstreamTooltipContent>
        </UpstreamTooltip>
      </UpstreamTooltipProvider>
    ),
    renderTidy: () => (
      <TidyTooltipProvider>
        <TidyTooltip>
          <TidyTooltipTrigger render={<TidyButton variant="outline" />}>
            Hover for Tooltip
          </TidyTooltipTrigger>
          <TidyTooltipContent>Tidycn .tcn-tooltip</TidyTooltipContent>
        </TidyTooltip>
      </TidyTooltipProvider>
    ),
  },
  {
    name: "hover-card",
    title: "Hover Card",
    category: getComponentCategory("hover-card"),
    renderUpstream: () => (
      <UpstreamHoverCard>
        <UpstreamHoverCardTrigger render={<UpstreamButton variant="link" />}>
          @tidycn
        </UpstreamHoverCardTrigger>
        <UpstreamHoverCardContent>
          Upstream HoverCard preview for Base UI.
        </UpstreamHoverCardContent>
      </UpstreamHoverCard>
    ),
    renderTidy: () => (
      <TidyHoverCard>
        <TidyHoverCardTrigger render={<TidyButton variant="link" />}>
          @tidycn
        </TidyHoverCardTrigger>
        <TidyHoverCardContent>
          Tidycn HoverCard preview (.tcn-hover-card-content).
        </TidyHoverCardContent>
      </TidyHoverCard>
    ),
  },
  {
    name: "dropdown-menu",
    title: "Dropdown Menu",
    category: getComponentCategory("dropdown-menu"),
    renderUpstream: () => (
      <UpstreamDropdownMenu>
        <UpstreamDropdownMenuTrigger render={<UpstreamButton variant="outline" />}>
          Open Menu
        </UpstreamDropdownMenuTrigger>
        <UpstreamDropdownMenuContent>
          <UpstreamDropdownMenuItem>Profile</UpstreamDropdownMenuItem>
          <UpstreamDropdownMenuItem>Settings</UpstreamDropdownMenuItem>
          <UpstreamDropdownMenuSeparator />
          <UpstreamDropdownMenuItem variant="destructive">Sign out</UpstreamDropdownMenuItem>
        </UpstreamDropdownMenuContent>
      </UpstreamDropdownMenu>
    ),
    renderTidy: () => (
      <TidyDropdownMenu>
        <TidyDropdownMenuTrigger render={<TidyButton variant="outline" />}>
          Open Menu
        </TidyDropdownMenuTrigger>
        <TidyDropdownMenuContent>
          <TidyDropdownMenuItem>Profile</TidyDropdownMenuItem>
          <TidyDropdownMenuItem>Settings</TidyDropdownMenuItem>
          <TidyDropdownMenuSeparator />
          <TidyDropdownMenuItem variant="destructive">Sign out</TidyDropdownMenuItem>
        </TidyDropdownMenuContent>
      </TidyDropdownMenu>
    ),
  },
];
