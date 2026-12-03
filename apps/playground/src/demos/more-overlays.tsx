import { useState, type ComponentProps, type MouseEvent } from "react";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  ChartLineIcon,
  RotateCwIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import { toast as sonnerToast } from "sonner";
import * as TidyButton from "../../../../registry/ui/button";
import * as TidyContextMenu from "../../../../registry/ui/context-menu";
import * as TidyDrawer from "../../../../registry/ui/drawer";
import * as TidyMenubar from "../../../../registry/ui/menubar";
import * as TidyNavigationMenu from "../../../../registry/ui/navigation-menu";
import * as TidySonner from "../../../../registry/ui/sonner";
import * as TidyToast from "../../../../registry/ui/toast";
import * as UpstreamButton from "../upstream/button";
import * as UpstreamContextMenu from "../upstream/context-menu";
import * as UpstreamDrawer from "../upstream/drawer";
import * as UpstreamMenubar from "../upstream/menubar";
import * as UpstreamNavigationMenu from "../upstream/navigation-menu";
import * as UpstreamSonner from "../upstream/sonner";
import * as UpstreamToast from "../upstream/toast";
import { demoPair, type ComponentDemo } from "./types";

/*
 * Why these demos open so much from so few triggers: `pnpm run test:compare` runs
 * a whole demo (both sides, both themes) in one headless Chrome, and that Chrome
 * exited about 30 seconds after launch on the machine these were written on. A
 * trigger costs one to two seconds per side and theme, so a demo can afford two
 * or three. Sub-menus and nested drawers therefore open together with their
 * parent, and one button shows every toast type.
 */

// Toasts stay on screen until they are closed, so the comparison can read their styles.
const SONNER_DURATION = 1_000_000;

/** Demo links go nowhere: the playground routes on the URL hash. */
const stay = (event: MouseEvent) => event.preventDefault();

/*
 * Plain buttons on purpose: Button animates its hover and focus colors, and the
 * comparison waits for that after every forced state, which the drawer demo
 * cannot afford.
 */
const DRAWER_BUTTON = "inline-flex h-8 items-center justify-center rounded-md border px-3 text-sm font-medium";

type DrawerModules = { drawer: typeof UpstreamDrawer };
type DrawerProps = Omit<ComponentProps<DrawerModules["drawer"]["Drawer"]>, "children" | "open" | "onOpenChange">;

interface DrawerSpec extends DrawerProps {
  title: string;
  description: string;
}

/**
 * Two drawers on opposite edges. The inner one is nested in the outer one and opens
 * with it, so one trigger puts two swipe directions and the stacked state on screen.
 * Escape closes both; the close buttons and swiping close one drawer at a time.
 */
function DrawerPair({
  ui,
  trigger,
  outer: { title, description, ...outer },
  inner: { title: innerTitle, description: innerDescription, ...inner },
}: {
  ui: DrawerModules;
  trigger: string;
  outer: DrawerSpec;
  inner: DrawerSpec;
}) {
  const [open, setOpen] = useState(false);
  const { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } =
    ui.drawer;
  return (
    <Drawer {...outer} open={open} onOpenChange={setOpen}>
      <DrawerTrigger className={DRAWER_BUTTON}>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <p className="p-4">Swipe it away, or open the other drawer again.</p>
        <DrawerFooter>
          <Drawer
            {...inner}
            defaultOpen
            onOpenChange={(nextOpen, details) => {
              if (!nextOpen && (details.reason === "escape-key" || details.reason === "close-watcher")) setOpen(false);
            }}
          >
            <DrawerTrigger className={DRAWER_BUTTON}>Open again</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>{innerTitle}</DrawerTitle>
                <DrawerDescription>{innerDescription}</DrawerDescription>
              </DrawerHeader>
              <p className="p-4">Swipe it away or use the button. Escape closes both drawers.</p>
              <DrawerFooter>
                <DrawerClose className={DRAWER_BUTTON}>Close</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose className={DRAWER_BUTTON}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const MORE_OVERLAYS_DEMOS: ComponentDemo[] = [
  demoPair(
    "context-menu",
    "Context Menu",
    { contextMenu: UpstreamContextMenu },
    { contextMenu: TidyContextMenu },
    ({ contextMenu: m }) => (
      <m.ContextMenu>
        <m.ContextMenuTrigger className="flex h-20 w-64 items-center justify-center rounded-lg border border-dashed text-sm">
          Right click here
        </m.ContextMenuTrigger>
        <m.ContextMenuContent>
          <m.ContextMenuGroup>
            <m.ContextMenuLabel>Page</m.ContextMenuLabel>
            <m.ContextMenuItem>
              <ArrowLeftIcon />
              Back
              <m.ContextMenuShortcut>⌘[</m.ContextMenuShortcut>
            </m.ContextMenuItem>
            <m.ContextMenuItem disabled>
              <RotateCwIcon />
              Reload
              <m.ContextMenuShortcut>⌘R</m.ContextMenuShortcut>
            </m.ContextMenuItem>
            <m.ContextMenuItem inset>
              Save page
              <m.ContextMenuShortcut>⌘S</m.ContextMenuShortcut>
            </m.ContextMenuItem>
            {/* Open with its parent so the sub-menu content is on screen for the comparison. */}
            <m.ContextMenuSub defaultOpen closeParentOnEsc>
              <m.ContextMenuSubTrigger inset>More tools</m.ContextMenuSubTrigger>
              <m.ContextMenuSubContent>
                <m.ContextMenuItem>Name window</m.ContextMenuItem>
                <m.ContextMenuItem>Create shortcut</m.ContextMenuItem>
                <m.ContextMenuSeparator />
                <m.ContextMenuItem variant="destructive">
                  <Trash2Icon />
                  Clear data
                </m.ContextMenuItem>
              </m.ContextMenuSubContent>
            </m.ContextMenuSub>
            <m.ContextMenuSub>
              <m.ContextMenuSubTrigger>Share</m.ContextMenuSubTrigger>
              <m.ContextMenuSubContent>
                <m.ContextMenuItem>Copy link</m.ContextMenuItem>
                <m.ContextMenuItem>Email</m.ContextMenuItem>
              </m.ContextMenuSubContent>
            </m.ContextMenuSub>
          </m.ContextMenuGroup>
          <m.ContextMenuSeparator />
          <m.ContextMenuCheckboxItem defaultChecked>Show bookmarks</m.ContextMenuCheckboxItem>
          <m.ContextMenuCheckboxItem inset>Show full URLs</m.ContextMenuCheckboxItem>
          <m.ContextMenuCheckboxItem defaultChecked disabled>
            Show toolbar
          </m.ContextMenuCheckboxItem>
          <m.ContextMenuSeparator />
          <m.ContextMenuGroup>
            <m.ContextMenuLabel inset>People</m.ContextMenuLabel>
            <m.ContextMenuRadioGroup defaultValue="pedro">
              <m.ContextMenuRadioItem value="pedro">Pedro Duarte</m.ContextMenuRadioItem>
              <m.ContextMenuRadioItem value="colm" inset>
                Colm Tuite
              </m.ContextMenuRadioItem>
              <m.ContextMenuRadioItem value="jenny" disabled>
                Jenny Wilson
              </m.ContextMenuRadioItem>
            </m.ContextMenuRadioGroup>
          </m.ContextMenuGroup>
          <m.ContextMenuSeparator />
          <m.ContextMenuItem variant="destructive">
            <Trash2Icon />
            Delete
            <m.ContextMenuShortcut>⌫</m.ContextMenuShortcut>
          </m.ContextMenuItem>
        </m.ContextMenuContent>
      </m.ContextMenu>
    )
  ),

  demoPair(
    "drawer",
    "Drawer",
    { drawer: UpstreamDrawer },
    { drawer: TidyDrawer },
    (ui) => (
      <div className="flex flex-wrap gap-2">
        <DrawerPair
          ui={ui}
          trigger="Top + bottom"
          outer={{
            title: "Top drawer",
            description: "Scales back while the bottom drawer is open.",
            swipeDirection: "up",
            showSwipeHandle: true,
          }}
          inner={{
            title: "Bottom drawer",
            description: "Stacked on the top drawer, which steps back.",
            showSwipeHandle: true,
          }}
        />
        <DrawerPair
          ui={ui}
          trigger="Left + right"
          outer={{
            title: "Left drawer",
            description: "Scales back while the right drawer is open.",
            swipeDirection: "left",
            showSwipeHandle: true,
          }}
          inner={{
            title: "Right drawer",
            description: "Non-modal: it has no overlay of its own.",
            swipeDirection: "right",
            showSwipeHandle: true,
            modal: false,
          }}
        />
      </div>
    )
  ),

  demoPair("menubar", "Menubar", { menubar: UpstreamMenubar }, { menubar: TidyMenubar }, ({ menubar: m }) => (
    <div className="flex">
      <m.Menubar>
        <m.MenubarMenu>
          <m.MenubarTrigger>File</m.MenubarTrigger>
          <m.MenubarContent>
            <m.MenubarGroup>
              <m.MenubarItem>
                New Tab
                <m.MenubarShortcut>⌘T</m.MenubarShortcut>
              </m.MenubarItem>
              <m.MenubarItem disabled>New Window</m.MenubarItem>
            </m.MenubarGroup>
            <m.MenubarSeparator />
            {/* Open with its parent so the sub-menu content is on screen for the comparison. */}
            <m.MenubarSub defaultOpen closeParentOnEsc>
              <m.MenubarSubTrigger>Share</m.MenubarSubTrigger>
              <m.MenubarSubContent>
                <m.MenubarItem>Email link</m.MenubarItem>
                <m.MenubarItem>Messages</m.MenubarItem>
                <m.MenubarSeparator />
                <m.MenubarItem>
                  <UsersIcon />
                  Invite people
                </m.MenubarItem>
              </m.MenubarSubContent>
            </m.MenubarSub>
            <m.MenubarSeparator />
            <m.MenubarItem variant="destructive">
              <Trash2Icon />
              Delete
              <m.MenubarShortcut>⌫</m.MenubarShortcut>
            </m.MenubarItem>
          </m.MenubarContent>
        </m.MenubarMenu>
        <m.MenubarMenu>
          <m.MenubarTrigger>View</m.MenubarTrigger>
          <m.MenubarContent>
            <m.MenubarCheckboxItem defaultChecked>Bookmarks Bar</m.MenubarCheckboxItem>
            <m.MenubarCheckboxItem inset>Full URLs</m.MenubarCheckboxItem>
            <m.MenubarCheckboxItem defaultChecked disabled>
              Status Bar
            </m.MenubarCheckboxItem>
            <m.MenubarSeparator />
            <m.MenubarItem inset>
              <RotateCwIcon />
              Reload
              <m.MenubarShortcut>⌘R</m.MenubarShortcut>
            </m.MenubarItem>
            <m.MenubarSub>
              <m.MenubarSubTrigger inset>Zoom</m.MenubarSubTrigger>
              <m.MenubarSubContent>
                <m.MenubarItem>Zoom In</m.MenubarItem>
                <m.MenubarItem>Zoom Out</m.MenubarItem>
              </m.MenubarSubContent>
            </m.MenubarSub>
          </m.MenubarContent>
        </m.MenubarMenu>
        <m.MenubarMenu>
          <m.MenubarTrigger>Profiles</m.MenubarTrigger>
          <m.MenubarContent>
            <m.MenubarGroup>
              <m.MenubarLabel>Signed in</m.MenubarLabel>
              <m.MenubarRadioGroup defaultValue="benoit">
                <m.MenubarRadioItem value="andy">Andy</m.MenubarRadioItem>
                <m.MenubarRadioItem value="benoit">Benoit</m.MenubarRadioItem>
                <m.MenubarRadioItem value="luis" inset disabled>
                  Luis
                </m.MenubarRadioItem>
              </m.MenubarRadioGroup>
            </m.MenubarGroup>
            <m.MenubarSeparator />
            <m.MenubarGroup>
              <m.MenubarLabel inset>Manage</m.MenubarLabel>
              <m.MenubarItem inset>Edit profile</m.MenubarItem>
              <m.MenubarItem inset variant="destructive">
                Remove profile
              </m.MenubarItem>
            </m.MenubarGroup>
          </m.MenubarContent>
        </m.MenubarMenu>
      </m.Menubar>
    </div>
  )),

  demoPair(
    "navigation-menu",
    "Navigation Menu",
    { nav: UpstreamNavigationMenu },
    { nav: TidyNavigationMenu },
    ({ nav: n }) => (
      <n.NavigationMenu>
        <n.NavigationMenuList>
          <n.NavigationMenuItem>
            <n.NavigationMenuTrigger>Products</n.NavigationMenuTrigger>
            {/* The arrow is in-flow by default; pin it under the trigger. */}
            <n.NavigationMenuIndicator className="absolute inset-x-0" />
            <n.NavigationMenuContent>
              <ul className="grid w-72 gap-1">
                <li>
                  <n.NavigationMenuLink href="#" onClick={stay} active>
                    <ChartLineIcon />
                    Analytics
                  </n.NavigationMenuLink>
                </li>
                <li>
                  <n.NavigationMenuLink href="#" onClick={stay}>
                    <UsersIcon />
                    Customers
                  </n.NavigationMenuLink>
                </li>
                <li>
                  <n.NavigationMenuLink href="#" onClick={stay}>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium">Guides</span>
                      <span className="text-muted-foreground">Step by step walkthroughs.</span>
                    </div>
                  </n.NavigationMenuLink>
                </li>
              </ul>
            </n.NavigationMenuContent>
          </n.NavigationMenuItem>
          <n.NavigationMenuItem>
            <n.NavigationMenuLink href="#" onClick={stay}>
              <BookOpenIcon />
              Docs
            </n.NavigationMenuLink>
          </n.NavigationMenuItem>
          <n.NavigationMenuItem>
            <n.NavigationMenuLink href="#" onClick={stay} active className={n.navigationMenuTriggerStyle()}>
              Pricing
            </n.NavigationMenuLink>
          </n.NavigationMenuItem>
          <n.NavigationMenuItem>
            <n.NavigationMenuLink href="#" onClick={stay} className={n.navigationMenuTriggerStyle()}>
              Changelog
            </n.NavigationMenuLink>
          </n.NavigationMenuItem>
        </n.NavigationMenuList>
      </n.NavigationMenu>
    )
  ),

  demoPair(
    "sonner",
    "Sonner",
    { sonner: UpstreamSonner, button: UpstreamButton },
    { sonner: TidySonner, button: TidyButton },
    (ui, side) => {
      // sonner keeps one global toast list. Each side gets its own toaster id, so
      // the button only shows its toasts in the Toaster next to it.
      const toasterId = `sonner-demo-${side}`;
      // A fixed id per toast: clicking again updates the toasts instead of stacking copies.
      const options = (name: string) => ({ id: `${toasterId}-${name}`, toasterId, duration: SONNER_DURATION });
      return (
        <>
          <ui.button.Button
            variant="outline"
            data-compare-click
            onClick={() => {
              // One of every type. The last one is in front; three show, the rest wait behind.
              sonnerToast.loading("Uploading report", { ...options("loading"), description: "3 of 8 files sent." });
              sonnerToast.error("Upload failed", { ...options("error"), description: "The file is larger than 10 MB." });
              sonnerToast.warning("Storage almost full", { ...options("warning"), description: "You have used 90% of 5 GB." });
              sonnerToast.info("Update available", { ...options("info"), description: "Version 2.1 is ready." });
              sonnerToast("Event has been created", { ...options("default"), description: "Sunday, December 3 at 9:00 AM" });
              sonnerToast.success("Changes saved", {
                ...options("success"),
                description: "Your profile is up to date.",
                action: { label: "Undo", onClick: () => {} },
                cancel: { label: "Dismiss", onClick: () => {} },
              });
            }}
          >
            Show toasts
          </ui.button.Button>
          {/* The toasts never time out here, so give each one a close button. */}
          <ui.sonner.Toaster id={toasterId} closeButton />
        </>
      );
    }
  ),

  demoPair(
    "toast",
    "Toast",
    { toast: UpstreamToast, button: UpstreamButton },
    { toast: TidyToast, button: TidyButton },
    (ui) => {
      // Each toast module exports its own manager, so the two sides never share toasts.
      const { toast } = ui.toast;
      // `timeout: 0` keeps a toast until it is closed. A fixed id per toast: clicking
      // again updates the toasts instead of stacking copies.
      const options = (name: string) => ({ id: `toast-demo-${name}`, timeout: 0 });
      return (
        <ui.toast.Toaster>
          <ui.button.Button
            variant="outline"
            data-compare-click
            onClick={() => {
              // One of every type. The last one is in front, two are stacked behind it
              // and the other three are over the limit of three.
              toast.add({ ...options("loading"), type: "loading", title: "Uploading report", description: "3 of 8 files sent." });
              toast.add({
                ...options("error"),
                type: "error",
                title: "Upload failed",
                description: "The file is larger than 10 MB.",
                actionProps: { children: "Retry" },
              });
              toast.add({
                ...options("warning"),
                type: "warning",
                title: "Storage almost full",
                description: "You have used 90% of 5 GB.",
              });
              toast.add({ ...options("info"), type: "info", title: "Update available", description: "Version 2.1 is ready." });
              toast.add({ ...options("default"), title: "Event has been created", description: "Sunday, December 3 at 9:00 AM" });
              toast.add({
                ...options("success"),
                type: "success",
                title: "Changes saved",
                description: "Your profile is up to date.",
                actionProps: { children: "Undo" },
              });
            }}
          >
            Show toasts
          </ui.button.Button>
        </ui.toast.Toaster>
      );
    }
  ),
];
