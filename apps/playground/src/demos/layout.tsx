import { ChevronDownIcon, InboxIcon, LayersIcon } from "lucide-react";
import {
  Accordion as TidyAccordion,
  AccordionContent as TidyAccordionContent,
  AccordionItem as TidyAccordionItem,
  AccordionTrigger as TidyAccordionTrigger,
} from "../../../../registry/ui/accordion";
import {
  Avatar as TidyAvatar,
  AvatarFallback as TidyAvatarFallback,
  AvatarGroup as TidyAvatarGroup,
} from "../../../../registry/ui/avatar";
import {
  Breadcrumb as TidyBreadcrumb,
  BreadcrumbItem as TidyBreadcrumbItem,
  BreadcrumbLink as TidyBreadcrumbLink,
  BreadcrumbList as TidyBreadcrumbList,
  BreadcrumbPage as TidyBreadcrumbPage,
  BreadcrumbSeparator as TidyBreadcrumbSeparator,
} from "../../../../registry/ui/breadcrumb";
import { Button as TidyButton } from "../../../../registry/ui/button";
import {
  Card as TidyCard,
  CardAction as TidyCardAction,
  CardContent as TidyCardContent,
  CardDescription as TidyCardDescription,
  CardFooter as TidyCardFooter,
  CardHeader as TidyCardHeader,
  CardTitle as TidyCardTitle,
} from "../../../../registry/ui/card";
import {
  Collapsible as TidyCollapsible,
  CollapsibleContent as TidyCollapsibleContent,
  CollapsibleTrigger as TidyCollapsibleTrigger,
} from "../../../../registry/ui/collapsible";
import {
  Empty as TidyEmpty,
  EmptyDescription as TidyEmptyDescription,
  EmptyHeader as TidyEmptyHeader,
  EmptyMedia as TidyEmptyMedia,
  EmptyTitle as TidyEmptyTitle,
} from "../../../../registry/ui/empty";
import {
  Item as TidyItem,
  ItemContent as TidyItemContent,
  ItemDescription as TidyItemDescription,
  ItemMedia as TidyItemMedia,
  ItemTitle as TidyItemTitle,
} from "../../../../registry/ui/item";
import {
  Pagination as TidyPagination,
  PaginationContent as TidyPaginationContent,
  PaginationItem as TidyPaginationItem,
  PaginationLink as TidyPaginationLink,
  PaginationNext as TidyPaginationNext,
  PaginationPrevious as TidyPaginationPrevious,
} from "../../../../registry/ui/pagination";
import {
  Progress as TidyProgress,
  ProgressLabel as TidyProgressLabel,
  ProgressValue as TidyProgressValue,
} from "../../../../registry/ui/progress";
import { ScrollArea as TidyScrollArea } from "../../../../registry/ui/scroll-area";
import { Skeleton as TidySkeleton } from "../../../../registry/ui/skeleton";
import {
  Table as TidyTable,
  TableBody as TidyTableBody,
  TableCell as TidyTableCell,
  TableHead as TidyTableHead,
  TableHeader as TidyTableHeader,
  TableRow as TidyTableRow,
} from "../../../../registry/ui/table";
import {
  Accordion as UpstreamAccordion,
  AccordionContent as UpstreamAccordionContent,
  AccordionItem as UpstreamAccordionItem,
  AccordionTrigger as UpstreamAccordionTrigger,
} from "../upstream/accordion";
import {
  Avatar as UpstreamAvatar,
  AvatarFallback as UpstreamAvatarFallback,
  AvatarGroup as UpstreamAvatarGroup,
} from "../upstream/avatar";
import {
  Breadcrumb as UpstreamBreadcrumb,
  BreadcrumbItem as UpstreamBreadcrumbItem,
  BreadcrumbLink as UpstreamBreadcrumbLink,
  BreadcrumbList as UpstreamBreadcrumbList,
  BreadcrumbPage as UpstreamBreadcrumbPage,
  BreadcrumbSeparator as UpstreamBreadcrumbSeparator,
} from "../upstream/breadcrumb";
import { Button as UpstreamButton } from "../upstream/button";
import {
  Card as UpstreamCard,
  CardAction as UpstreamCardAction,
  CardContent as UpstreamCardContent,
  CardDescription as UpstreamCardDescription,
  CardFooter as UpstreamCardFooter,
  CardHeader as UpstreamCardHeader,
  CardTitle as UpstreamCardTitle,
} from "../upstream/card";
import {
  Collapsible as UpstreamCollapsible,
  CollapsibleContent as UpstreamCollapsibleContent,
  CollapsibleTrigger as UpstreamCollapsibleTrigger,
} from "../upstream/collapsible";
import {
  Empty as UpstreamEmpty,
  EmptyDescription as UpstreamEmptyDescription,
  EmptyHeader as UpstreamEmptyHeader,
  EmptyMedia as UpstreamEmptyMedia,
  EmptyTitle as UpstreamEmptyTitle,
} from "../upstream/empty";
import {
  Item as UpstreamItem,
  ItemContent as UpstreamItemContent,
  ItemDescription as UpstreamItemDescription,
  ItemMedia as UpstreamItemMedia,
  ItemTitle as UpstreamItemTitle,
} from "../upstream/item";
import {
  Pagination as UpstreamPagination,
  PaginationContent as UpstreamPaginationContent,
  PaginationItem as UpstreamPaginationItem,
  PaginationLink as UpstreamPaginationLink,
  PaginationNext as UpstreamPaginationNext,
  PaginationPrevious as UpstreamPaginationPrevious,
} from "../upstream/pagination";
import {
  Progress as UpstreamProgress,
  ProgressLabel as UpstreamProgressLabel,
  ProgressValue as UpstreamProgressValue,
} from "../upstream/progress";
import { ScrollArea as UpstreamScrollArea } from "../upstream/scroll-area";
import { Skeleton as UpstreamSkeleton } from "../upstream/skeleton";
import {
  Table as UpstreamTable,
  TableBody as UpstreamTableBody,
  TableCell as UpstreamTableCell,
  TableHead as UpstreamTableHead,
  TableHeader as UpstreamTableHeader,
  TableRow as UpstreamTableRow,
} from "../upstream/table";
import { getComponentCategory } from "./categories";
import type { ComponentDemo } from "./types";

export const LAYOUT_DEMOS: ComponentDemo[] = [
  {
    name: "card",
    title: "Card",
    category: getComponentCategory("card"),
    renderUpstream: () => (
      <UpstreamCard>
        <UpstreamCardHeader>
          <UpstreamCardTitle>Upstream Card</UpstreamCardTitle>
          <UpstreamCardDescription>Default spacing with action slot.</UpstreamCardDescription>
          <UpstreamCardAction>
            <UpstreamButton size="xs" variant="outline">
              Action
            </UpstreamButton>
          </UpstreamCardAction>
        </UpstreamCardHeader>
        <UpstreamCardContent>
          <p>Card body content with upstream utility strings.</p>
        </UpstreamCardContent>
        <UpstreamCardFooter className="justify-end gap-2">
          <UpstreamButton variant="ghost">Cancel</UpstreamButton>
          <UpstreamButton>Save</UpstreamButton>
        </UpstreamCardFooter>
      </UpstreamCard>
    ),
    renderTidy: () => (
      <TidyCard>
        <TidyCardHeader>
          <TidyCardTitle>TidyCN Card</TidyCardTitle>
          <TidyCardDescription>Default spacing with action slot.</TidyCardDescription>
          <TidyCardAction>
            <TidyButton size="xs" variant="outline">
              Action
            </TidyButton>
          </TidyCardAction>
        </TidyCardHeader>
        <TidyCardContent>
          <p>Card body content with concise .tcn-card classes.</p>
        </TidyCardContent>
        <TidyCardFooter className="justify-end gap-2">
          <TidyButton variant="ghost">Cancel</TidyButton>
          <TidyButton>Save</TidyButton>
        </TidyCardFooter>
      </TidyCard>
    ),
  },
  {
    name: "accordion",
    title: "Accordion",
    category: getComponentCategory("accordion"),
    renderUpstream: () => (
      <UpstreamAccordion defaultValue={["item-1"]}>
        <UpstreamAccordionItem value="item-1">
          <UpstreamAccordionTrigger>Is it Base UI powered?</UpstreamAccordionTrigger>
          <UpstreamAccordionContent>
            Yes. Built directly on @base-ui/react/accordion primitives.
          </UpstreamAccordionContent>
        </UpstreamAccordionItem>
        <UpstreamAccordionItem value="item-2">
          <UpstreamAccordionTrigger>Can utilities override styles?</UpstreamAccordionTrigger>
          <UpstreamAccordionContent>
            Yes. Rules sit inside @layer components so Tailwind utilities win.
          </UpstreamAccordionContent>
        </UpstreamAccordionItem>
      </UpstreamAccordion>
    ),
    renderTidy: () => (
      <TidyAccordion defaultValue={["item-1"]}>
        <TidyAccordionItem value="item-1">
          <TidyAccordionTrigger>Is it Base UI powered?</TidyAccordionTrigger>
          <TidyAccordionContent>
            Yes. Built directly on @base-ui/react/accordion primitives.
          </TidyAccordionContent>
        </TidyAccordionItem>
        <TidyAccordionItem value="item-2">
          <TidyAccordionTrigger>Can utilities override styles?</TidyAccordionTrigger>
          <TidyAccordionContent>
            Yes. Rules sit inside @layer components so Tailwind utilities win.
          </TidyAccordionContent>
        </TidyAccordionItem>
      </TidyAccordion>
    ),
  },
  {
    name: "collapsible",
    title: "Collapsible",
    category: getComponentCategory("collapsible"),
    renderUpstream: () => (
      <UpstreamCollapsible defaultOpen className="space-y-2">
        <UpstreamCollapsibleTrigger
          render={<UpstreamButton variant="outline" size="sm" className="w-full justify-between" />}
        >
          <span>Toggle Details</span>
          <ChevronDownIcon />
        </UpstreamCollapsibleTrigger>
        <UpstreamCollapsibleContent className="rounded-lg border p-3 text-sm">
          Upstream collapsible panel content.
        </UpstreamCollapsibleContent>
      </UpstreamCollapsible>
    ),
    renderTidy: () => (
      <TidyCollapsible defaultOpen className="space-y-2">
        <TidyCollapsibleTrigger
          render={<TidyButton variant="outline" size="sm" className="w-full justify-between" />}
        >
          <span>Toggle Details</span>
          <ChevronDownIcon />
        </TidyCollapsibleTrigger>
        <TidyCollapsibleContent className="rounded-lg border p-3 text-sm">
          TidyCN collapsible panel content.
        </TidyCollapsibleContent>
      </TidyCollapsible>
    ),
  },
  {
    name: "avatar",
    title: "Avatar",
    category: getComponentCategory("avatar"),
    renderUpstream: () => (
      <div className="flex items-center gap-4">
        <UpstreamAvatar size="sm">
          <UpstreamAvatarFallback>SM</UpstreamAvatarFallback>
        </UpstreamAvatar>
        <UpstreamAvatar>
          <UpstreamAvatarFallback>MD</UpstreamAvatarFallback>
        </UpstreamAvatar>
        <UpstreamAvatar size="lg">
          <UpstreamAvatarFallback>LG</UpstreamAvatarFallback>
        </UpstreamAvatar>
        <UpstreamAvatarGroup>
          <UpstreamAvatar>
            <UpstreamAvatarFallback>DA</UpstreamAvatarFallback>
          </UpstreamAvatar>
          <UpstreamAvatar>
            <UpstreamAvatarFallback>TC</UpstreamAvatarFallback>
          </UpstreamAvatar>
        </UpstreamAvatarGroup>
      </div>
    ),
    renderTidy: () => (
      <div className="flex items-center gap-4">
        <TidyAvatar size="sm">
          <TidyAvatarFallback>SM</TidyAvatarFallback>
        </TidyAvatar>
        <TidyAvatar>
          <TidyAvatarFallback>MD</TidyAvatarFallback>
        </TidyAvatar>
        <TidyAvatar size="lg">
          <TidyAvatarFallback>LG</TidyAvatarFallback>
        </TidyAvatar>
        <TidyAvatarGroup>
          <TidyAvatar>
            <TidyAvatarFallback>DA</TidyAvatarFallback>
          </TidyAvatar>
          <TidyAvatar>
            <TidyAvatarFallback>TC</TidyAvatarFallback>
          </TidyAvatar>
        </TidyAvatarGroup>
      </div>
    ),
  },
  {
    name: "table",
    title: "Table",
    category: getComponentCategory("table"),
    renderUpstream: () => (
      <UpstreamTable>
        <UpstreamTableHeader>
          <UpstreamTableRow>
            <UpstreamTableHead>Component</UpstreamTableHead>
            <UpstreamTableHead>Class</UpstreamTableHead>
            <UpstreamTableHead className="text-right">Rules</UpstreamTableHead>
          </UpstreamTableRow>
        </UpstreamTableHeader>
        <UpstreamTableBody>
          <UpstreamTableRow>
            <UpstreamTableCell>Button</UpstreamTableCell>
            <UpstreamTableCell>.tcn-btn</UpstreamTableCell>
            <UpstreamTableCell className="text-right">15</UpstreamTableCell>
          </UpstreamTableRow>
          <UpstreamTableRow>
            <UpstreamTableCell>Card</UpstreamTableCell>
            <UpstreamTableCell>.tcn-card</UpstreamTableCell>
            <UpstreamTableCell className="text-right">7</UpstreamTableCell>
          </UpstreamTableRow>
        </UpstreamTableBody>
      </UpstreamTable>
    ),
    renderTidy: () => (
      <TidyTable>
        <TidyTableHeader>
          <TidyTableRow>
            <TidyTableHead>Component</TidyTableHead>
            <TidyTableHead>Class</TidyTableHead>
            <TidyTableHead className="text-right">Rules</TidyTableHead>
          </TidyTableRow>
        </TidyTableHeader>
        <TidyTableBody>
          <TidyTableRow>
            <TidyTableCell>Button</TidyTableCell>
            <TidyTableCell>.tcn-btn</TidyTableCell>
            <TidyTableCell className="text-right">15</TidyTableCell>
          </TidyTableRow>
          <TidyTableRow>
            <TidyTableCell>Card</TidyTableCell>
            <TidyTableCell>.tcn-card</TidyTableCell>
            <TidyTableCell className="text-right">7</TidyTableCell>
          </TidyTableRow>
        </TidyTableBody>
      </TidyTable>
    ),
  },
  {
    name: "progress",
    title: "Progress",
    category: getComponentCategory("progress"),
    renderUpstream: () => (
      <UpstreamProgress value={68}>
        <UpstreamProgressLabel>Registry Coverage</UpstreamProgressLabel>
        <UpstreamProgressValue />
      </UpstreamProgress>
    ),
    renderTidy: () => (
      <TidyProgress value={68}>
        <TidyProgressLabel>Registry Coverage</TidyProgressLabel>
        <TidyProgressValue />
      </TidyProgress>
    ),
  },
  {
    name: "skeleton",
    title: "Skeleton",
    category: getComponentCategory("skeleton"),
    renderUpstream: () => (
      <div className="flex items-center gap-3">
        <UpstreamSkeleton className="size-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <UpstreamSkeleton className="h-4 w-3/4" />
          <UpstreamSkeleton className="h-3 w-1/2" />
        </div>
      </div>
    ),
    renderTidy: () => (
      <div className="flex items-center gap-3">
        <TidySkeleton className="size-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <TidySkeleton className="h-4 w-3/4" />
          <TidySkeleton className="h-3 w-1/2" />
        </div>
      </div>
    ),
  },
  {
    name: "scroll-area",
    title: "Scroll Area",
    category: getComponentCategory("scroll-area"),
    renderUpstream: () => (
      <UpstreamScrollArea className="h-28 rounded-lg border p-3 text-sm">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="py-1 border-b last:border-b-0">
            Upstream scrollable row #{i + 1}
          </div>
        ))}
      </UpstreamScrollArea>
    ),
    renderTidy: () => (
      <TidyScrollArea className="h-28 rounded-lg border p-3 text-sm">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="py-1 border-b last:border-b-0">
            TidyCN scrollable row #{i + 1}
          </div>
        ))}
      </TidyScrollArea>
    ),
  },
  {
    name: "empty",
    title: "Empty",
    category: getComponentCategory("empty"),
    renderUpstream: () => (
      <UpstreamEmpty className="border p-6">
        <UpstreamEmptyHeader>
          <UpstreamEmptyMedia variant="icon">
            <InboxIcon />
          </UpstreamEmptyMedia>
          <UpstreamEmptyTitle>No items found</UpstreamEmptyTitle>
          <UpstreamEmptyDescription>Try another search filter.</UpstreamEmptyDescription>
        </UpstreamEmptyHeader>
      </UpstreamEmpty>
    ),
    renderTidy: () => (
      <TidyEmpty className="border p-6">
        <TidyEmptyHeader>
          <TidyEmptyMedia variant="icon">
            <InboxIcon />
          </TidyEmptyMedia>
          <TidyEmptyTitle>No items found</TidyEmptyTitle>
          <TidyEmptyDescription>Try another search filter.</TidyEmptyDescription>
        </TidyEmptyHeader>
      </TidyEmpty>
    ),
  },
  {
    name: "item",
    title: "Item",
    category: getComponentCategory("item"),
    renderUpstream: () => (
      <UpstreamItem variant="outline">
        <UpstreamItemMedia variant="icon">
          <LayersIcon />
        </UpstreamItemMedia>
        <UpstreamItemContent>
          <UpstreamItemTitle>Tailwind v4 Cascade Layers</UpstreamItemTitle>
          <UpstreamItemDescription>
            Component rules live in @layer components.
          </UpstreamItemDescription>
        </UpstreamItemContent>
      </UpstreamItem>
    ),
    renderTidy: () => (
      <TidyItem variant="outline">
        <TidyItemMedia variant="icon">
          <LayersIcon />
        </TidyItemMedia>
        <TidyItemContent>
          <TidyItemTitle>Tailwind v4 Cascade Layers</TidyItemTitle>
          <TidyItemDescription>
            Component rules live in @layer components.
          </TidyItemDescription>
        </TidyItemContent>
      </TidyItem>
    ),
  },
  {
    name: "breadcrumb",
    title: "Breadcrumb",
    category: getComponentCategory("breadcrumb"),
    renderUpstream: () => (
      <UpstreamBreadcrumb>
        <UpstreamBreadcrumbList>
          <UpstreamBreadcrumbItem>
            <UpstreamBreadcrumbLink href="#home">Home</UpstreamBreadcrumbLink>
          </UpstreamBreadcrumbItem>
          <UpstreamBreadcrumbSeparator />
          <UpstreamBreadcrumbItem>
            <UpstreamBreadcrumbLink href="#registry">Registry</UpstreamBreadcrumbLink>
          </UpstreamBreadcrumbItem>
          <UpstreamBreadcrumbSeparator />
          <UpstreamBreadcrumbItem>
            <UpstreamBreadcrumbPage>Breadcrumb</UpstreamBreadcrumbPage>
          </UpstreamBreadcrumbItem>
        </UpstreamBreadcrumbList>
      </UpstreamBreadcrumb>
    ),
    renderTidy: () => (
      <TidyBreadcrumb>
        <TidyBreadcrumbList>
          <TidyBreadcrumbItem>
            <TidyBreadcrumbLink href="#home">Home</TidyBreadcrumbLink>
          </TidyBreadcrumbItem>
          <TidyBreadcrumbSeparator />
          <TidyBreadcrumbItem>
            <TidyBreadcrumbLink href="#registry">Registry</TidyBreadcrumbLink>
          </TidyBreadcrumbItem>
          <TidyBreadcrumbSeparator />
          <TidyBreadcrumbItem>
            <TidyBreadcrumbPage>Breadcrumb</TidyBreadcrumbPage>
          </TidyBreadcrumbItem>
        </TidyBreadcrumbList>
      </TidyBreadcrumb>
    ),
  },
  {
    name: "pagination",
    title: "Pagination",
    category: getComponentCategory("pagination"),
    renderUpstream: () => (
      <UpstreamPagination>
        <UpstreamPaginationContent>
          <UpstreamPaginationItem>
            <UpstreamPaginationPrevious href="#prev" />
          </UpstreamPaginationItem>
          <UpstreamPaginationItem>
            <UpstreamPaginationLink href="#1" isActive>
              1
            </UpstreamPaginationLink>
          </UpstreamPaginationItem>
          <UpstreamPaginationItem>
            <UpstreamPaginationLink href="#2">2</UpstreamPaginationLink>
          </UpstreamPaginationItem>
          <UpstreamPaginationItem>
            <UpstreamPaginationNext href="#next" />
          </UpstreamPaginationItem>
        </UpstreamPaginationContent>
      </UpstreamPagination>
    ),
    renderTidy: () => (
      <TidyPagination>
        <TidyPaginationContent>
          <TidyPaginationItem>
            <TidyPaginationPrevious href="#prev" />
          </TidyPaginationItem>
          <TidyPaginationItem>
            <TidyPaginationLink href="#1" isActive>
              1
            </TidyPaginationLink>
          </TidyPaginationItem>
          <TidyPaginationItem>
            <TidyPaginationLink href="#2">2</TidyPaginationLink>
          </TidyPaginationItem>
          <TidyPaginationItem>
            <TidyPaginationNext href="#next" />
          </TidyPaginationItem>
        </TidyPaginationContent>
      </TidyPagination>
    ),
  },
];
