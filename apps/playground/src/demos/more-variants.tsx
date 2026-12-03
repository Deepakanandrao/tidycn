import type { ReactNode } from "react";
import {
  BoldIcon,
  CircleAlertIcon,
  FileIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  ThumbsUpIcon,
  Trash2Icon,
} from "lucide-react";
import * as TidyAlert from "../../../../registry/ui/alert";
import * as TidyAlertDialog from "../../../../registry/ui/alert-dialog";
import * as TidyAvatar from "../../../../registry/ui/avatar";
import * as TidyBreadcrumb from "../../../../registry/ui/breadcrumb";
import * as TidyBubble from "../../../../registry/ui/bubble";
import * as TidyButton from "../../../../registry/ui/button";
import * as TidyButtonGroup from "../../../../registry/ui/button-group";
import * as TidyCheckbox from "../../../../registry/ui/checkbox";
import * as TidyDropdownMenu from "../../../../registry/ui/dropdown-menu";
import * as TidyEmpty from "../../../../registry/ui/empty";
import * as TidyField from "../../../../registry/ui/field";
import * as TidyInput from "../../../../registry/ui/input";
import * as TidyInputGroup from "../../../../registry/ui/input-group";
import * as TidyItem from "../../../../registry/ui/item";
import * as TidyNativeSelect from "../../../../registry/ui/native-select";
import * as TidyPagination from "../../../../registry/ui/pagination";
import * as TidySelect from "../../../../registry/ui/select";
import * as TidySheet from "../../../../registry/ui/sheet";
import * as TidyTable from "../../../../registry/ui/table";
import * as TidyTabs from "../../../../registry/ui/tabs";
import * as TidyToggle from "../../../../registry/ui/toggle";
import * as UpstreamAlert from "../upstream/alert";
import * as UpstreamAlertDialog from "../upstream/alert-dialog";
import * as UpstreamAvatar from "../upstream/avatar";
import * as UpstreamBreadcrumb from "../upstream/breadcrumb";
import * as UpstreamBubble from "../upstream/bubble";
import * as UpstreamButton from "../upstream/button";
import * as UpstreamButtonGroup from "../upstream/button-group";
import * as UpstreamCheckbox from "../upstream/checkbox";
import * as UpstreamDropdownMenu from "../upstream/dropdown-menu";
import * as UpstreamEmpty from "../upstream/empty";
import * as UpstreamField from "../upstream/field";
import * as UpstreamInput from "../upstream/input";
import * as UpstreamInputGroup from "../upstream/input-group";
import * as UpstreamItem from "../upstream/item";
import * as UpstreamNativeSelect from "../upstream/native-select";
import * as UpstreamPagination from "../upstream/pagination";
import * as UpstreamSelect from "../upstream/select";
import * as UpstreamSheet from "../upstream/sheet";
import * as UpstreamTable from "../upstream/table";
import * as UpstreamTabs from "../upstream/tabs";
import * as UpstreamToggle from "../upstream/toggle";
import type { ComponentDemo } from "./types";

// More variants and parts for demos in actions.tsx, forms.tsx, layout.tsx,
// overlays.tsx and messaging.tsx. Those demos show a typical use. The blocks
// here add the sizes, variants and optional parts they leave out, so that
// `pnpm run test:compare` puts every class on an element at least once.
//
// One render function per component serves both sides, as in demoPair. The
// same rules apply: no timers, random values, dates or network.

const upstream = {
  alert: UpstreamAlert,
  alertDialog: UpstreamAlertDialog,
  avatar: UpstreamAvatar,
  breadcrumb: UpstreamBreadcrumb,
  bubble: UpstreamBubble,
  button: UpstreamButton,
  buttonGroup: UpstreamButtonGroup,
  checkbox: UpstreamCheckbox,
  dropdownMenu: UpstreamDropdownMenu,
  empty: UpstreamEmpty,
  field: UpstreamField,
  input: UpstreamInput,
  inputGroup: UpstreamInputGroup,
  item: UpstreamItem,
  nativeSelect: UpstreamNativeSelect,
  pagination: UpstreamPagination,
  select: UpstreamSelect,
  sheet: UpstreamSheet,
  table: UpstreamTable,
  tabs: UpstreamTabs,
  toggle: UpstreamToggle,
};

type Modules = typeof upstream;
type Side = "upstream" | "tidy";

const tidy: Modules = {
  alert: TidyAlert,
  alertDialog: TidyAlertDialog,
  avatar: TidyAvatar,
  breadcrumb: TidyBreadcrumb,
  bubble: TidyBubble,
  button: TidyButton,
  buttonGroup: TidyButtonGroup,
  checkbox: TidyCheckbox,
  dropdownMenu: TidyDropdownMenu,
  empty: TidyEmpty,
  field: TidyField,
  input: TidyInput,
  inputGroup: TidyInputGroup,
  item: TidyItem,
  nativeSelect: TidyNativeSelect,
  pagination: TidyPagination,
  select: TidySelect,
  sheet: TidySheet,
  table: TidyTable,
  tabs: TidyTabs,
  toggle: TidyToggle,
};

// An inline picture, so the avatar and item images need no network.
const PORTRAIT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23d4d4d8'/%3E%3Ccircle cx='20' cy='16' r='7' fill='%2371717a'/%3E%3Cpath d='M6 40a14 14 0 0 1 28 0' fill='%2371717a'/%3E%3C/svg%3E";

const ICON_BUTTON_SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;
const TOGGLE_SIZES = ["sm", "default", "lg"] as const;
const TOGGLE_VARIANTS = ["default", "outline"] as const;
const BUBBLE_VARIANTS = ["secondary", "tinted", "outline", "ghost", "destructive"] as const;

// Enough options that the list is taller than the window, which is what makes
// the select show its scroll buttons.
const SELECT_GROUPS = [
  { label: "First half", start: 1 },
  { label: "Second half", start: 31 },
].map((group) => ({
  label: group.label,
  options: Array.from({ length: 30 }, (_, index) => `Option ${group.start + index}`),
}));

const MORE_VARIANTS: Record<string, (ui: Modules, side: Side) => ReactNode> = {
  button: (ui) => (
    <div className="flex flex-wrap items-center gap-2">
      {ICON_BUTTON_SIZES.map((size) => (
        <ui.button.Button key={size} size={size} variant="outline" aria-label={`Add (${size})`}>
          <PlusIcon />
        </ui.button.Button>
      ))}
    </div>
  ),

  toggle: (ui) => (
    <div className="flex flex-wrap items-center gap-2">
      {TOGGLE_SIZES.flatMap((size) =>
        TOGGLE_VARIANTS.map((variant) => (
          <ui.toggle.Toggle
            key={`${size}-${variant}`}
            size={size}
            variant={variant}
            aria-label={`Bold (${size}, ${variant})`}
          >
            <BoldIcon />
            {size}
          </ui.toggle.Toggle>
        ))
      )}
    </div>
  ),

  "button-group": (ui) => (
    <div className="flex flex-wrap items-start gap-4">
      <ui.buttonGroup.ButtonGroup orientation="vertical">
        <ui.button.Button variant="outline">Top</ui.button.Button>
        <ui.button.Button variant="outline">Middle</ui.button.Button>
        <ui.button.Button variant="outline">Bottom</ui.button.Button>
      </ui.buttonGroup.ButtonGroup>
      <ui.buttonGroup.ButtonGroup>
        <ui.buttonGroup.ButtonGroupText>https://</ui.buttonGroup.ButtonGroupText>
        <ui.button.Button variant="secondary">Copy</ui.button.Button>
        <ui.buttonGroup.ButtonGroupSeparator />
        <ui.button.Button variant="secondary">Open</ui.button.Button>
      </ui.buttonGroup.ButtonGroup>
    </div>
  ),

  alert: (ui) => (
    <ui.alert.Alert>
      <CircleAlertIcon />
      <ui.alert.AlertTitle>Update ready</ui.alert.AlertTitle>
      <ui.alert.AlertDescription>Restart the app to install it.</ui.alert.AlertDescription>
      <ui.alert.AlertAction>
        <ui.button.Button size="xs" variant="outline">
          Restart
        </ui.button.Button>
      </ui.alert.AlertAction>
    </ui.alert.Alert>
  ),

  tabs: (ui) => (
    <ui.tabs.Tabs defaultValue="code">
      <ui.tabs.TabsList variant="line">
        <ui.tabs.TabsTrigger value="code">Code</ui.tabs.TabsTrigger>
        <ui.tabs.TabsTrigger value="preview">Preview</ui.tabs.TabsTrigger>
      </ui.tabs.TabsList>
      <ui.tabs.TabsContent value="code">The line variant, first panel.</ui.tabs.TabsContent>
      <ui.tabs.TabsContent value="preview">The line variant, second panel.</ui.tabs.TabsContent>
    </ui.tabs.Tabs>
  ),

  "alert-dialog": (ui) => (
    <ui.alertDialog.AlertDialog>
      <ui.alertDialog.AlertDialogTrigger render={<ui.button.Button variant="outline" />}>
        Delete file
      </ui.alertDialog.AlertDialogTrigger>
      <ui.alertDialog.AlertDialogContent size="sm">
        <ui.alertDialog.AlertDialogHeader>
          <ui.alertDialog.AlertDialogMedia>
            <Trash2Icon />
          </ui.alertDialog.AlertDialogMedia>
          <ui.alertDialog.AlertDialogTitle>Delete the file?</ui.alertDialog.AlertDialogTitle>
          <ui.alertDialog.AlertDialogDescription>
            It moves to the trash.
          </ui.alertDialog.AlertDialogDescription>
        </ui.alertDialog.AlertDialogHeader>
        <ui.alertDialog.AlertDialogFooter>
          <ui.alertDialog.AlertDialogCancel>Cancel</ui.alertDialog.AlertDialogCancel>
          <ui.alertDialog.AlertDialogAction>Delete</ui.alertDialog.AlertDialogAction>
        </ui.alertDialog.AlertDialogFooter>
      </ui.alertDialog.AlertDialogContent>
    </ui.alertDialog.AlertDialog>
  ),

  sheet: (ui) => (
    <ui.sheet.Sheet>
      <ui.sheet.SheetTrigger render={<ui.button.Button variant="outline" />}>
        Open filters
      </ui.sheet.SheetTrigger>
      <ui.sheet.SheetContent side="left">
        <ui.sheet.SheetHeader>
          <ui.sheet.SheetTitle>Filters</ui.sheet.SheetTitle>
          <ui.sheet.SheetDescription>A sheet on the left with a footer.</ui.sheet.SheetDescription>
        </ui.sheet.SheetHeader>
        <ui.sheet.SheetFooter>
          <ui.button.Button>Apply</ui.button.Button>
          <ui.sheet.SheetClose render={<ui.button.Button variant="outline" />}>
            Cancel
          </ui.sheet.SheetClose>
        </ui.sheet.SheetFooter>
      </ui.sheet.SheetContent>
    </ui.sheet.Sheet>
  ),

  "dropdown-menu": (ui) => (
    <ui.dropdownMenu.DropdownMenu>
      <ui.dropdownMenu.DropdownMenuTrigger render={<ui.button.Button variant="outline" />}>
        View options
      </ui.dropdownMenu.DropdownMenuTrigger>
      <ui.dropdownMenu.DropdownMenuContent className="w-48">
        <ui.dropdownMenu.DropdownMenuGroup>
          <ui.dropdownMenu.DropdownMenuLabel>Panels</ui.dropdownMenu.DropdownMenuLabel>
          <ui.dropdownMenu.DropdownMenuCheckboxItem checked>
            Status bar
          </ui.dropdownMenu.DropdownMenuCheckboxItem>
          <ui.dropdownMenu.DropdownMenuCheckboxItem>
            Activity bar
          </ui.dropdownMenu.DropdownMenuCheckboxItem>
        </ui.dropdownMenu.DropdownMenuGroup>
        <ui.dropdownMenu.DropdownMenuSeparator />
        <ui.dropdownMenu.DropdownMenuGroup>
          <ui.dropdownMenu.DropdownMenuLabel>Position</ui.dropdownMenu.DropdownMenuLabel>
          <ui.dropdownMenu.DropdownMenuRadioGroup value="bottom">
            <ui.dropdownMenu.DropdownMenuRadioItem value="top">
              Top
            </ui.dropdownMenu.DropdownMenuRadioItem>
            <ui.dropdownMenu.DropdownMenuRadioItem value="bottom">
              Bottom
            </ui.dropdownMenu.DropdownMenuRadioItem>
          </ui.dropdownMenu.DropdownMenuRadioGroup>
        </ui.dropdownMenu.DropdownMenuGroup>
      </ui.dropdownMenu.DropdownMenuContent>
    </ui.dropdownMenu.DropdownMenu>
  ),

  select: (ui) => (
    <ui.select.Select defaultValue="Option 30">
      <ui.select.SelectTrigger size="sm" className="w-56">
        <ui.select.SelectValue />
      </ui.select.SelectTrigger>
      <ui.select.SelectContent>
        {SELECT_GROUPS.map((group, index) => (
          <ui.select.SelectGroup key={group.label}>
            {index > 0 && <ui.select.SelectSeparator />}
            <ui.select.SelectLabel>{group.label}</ui.select.SelectLabel>
            {group.options.map((option) => (
              <ui.select.SelectItem key={option} value={option}>
                {option}
              </ui.select.SelectItem>
            ))}
          </ui.select.SelectGroup>
        ))}
      </ui.select.SelectContent>
    </ui.select.Select>
  ),

  "native-select": (ui) => (
    <ui.nativeSelect.NativeSelect size="sm" defaultValue="vite">
      <ui.nativeSelect.NativeSelectOptGroup label="Build tools">
        <ui.nativeSelect.NativeSelectOption value="vite">Vite</ui.nativeSelect.NativeSelectOption>
        <ui.nativeSelect.NativeSelectOption value="rspack">Rspack</ui.nativeSelect.NativeSelectOption>
      </ui.nativeSelect.NativeSelectOptGroup>
      <ui.nativeSelect.NativeSelectOptGroup label="Frameworks">
        <ui.nativeSelect.NativeSelectOption value="next">Next.js</ui.nativeSelect.NativeSelectOption>
      </ui.nativeSelect.NativeSelectOptGroup>
    </ui.nativeSelect.NativeSelect>
  ),

  "input-group": (ui) => (
    <div className="grid max-w-sm gap-3">
      <ui.inputGroup.InputGroup>
        <ui.inputGroup.InputGroupInput placeholder="Search the docs" aria-label="Search the docs" />
        <ui.inputGroup.InputGroupAddon>
          <SearchIcon />
        </ui.inputGroup.InputGroupAddon>
        <ui.inputGroup.InputGroupAddon align="inline-end">
          <ui.inputGroup.InputGroupButton>Search</ui.inputGroup.InputGroupButton>
        </ui.inputGroup.InputGroupAddon>
      </ui.inputGroup.InputGroup>
      <ui.inputGroup.InputGroup>
        <ui.inputGroup.InputGroupAddon align="block-start">
          <ui.inputGroup.InputGroupText>Reply</ui.inputGroup.InputGroupText>
        </ui.inputGroup.InputGroupAddon>
        <ui.inputGroup.InputGroupTextarea placeholder="Write a reply" aria-label="Reply" />
        <ui.inputGroup.InputGroupAddon align="block-end">
          <ui.inputGroup.InputGroupButton size="icon-sm" variant="default" aria-label="Send">
            <SendIcon />
          </ui.inputGroup.InputGroupButton>
        </ui.inputGroup.InputGroupAddon>
      </ui.inputGroup.InputGroup>
    </div>
  ),

  field: (ui, side) => (
    <div className="grid max-w-lg gap-6">
      <ui.field.FieldSet>
        <ui.field.FieldLegend>Notifications</ui.field.FieldLegend>
        <ui.field.FieldDescription>Choose what you hear about.</ui.field.FieldDescription>
        <ui.field.FieldGroup>
          <ui.field.Field orientation="horizontal">
            <ui.checkbox.Checkbox id={`${side}-more-field-updates`} defaultChecked />
            <ui.field.FieldContent>
              <ui.field.FieldLabel htmlFor={`${side}-more-field-updates`}>
                Product updates
              </ui.field.FieldLabel>
              <ui.field.FieldDescription>One message for each release.</ui.field.FieldDescription>
            </ui.field.FieldContent>
          </ui.field.Field>
          <ui.field.FieldSeparator />
          <ui.field.Field orientation="responsive">
            <ui.field.FieldContent>
              <ui.field.FieldTitle>Reply address</ui.field.FieldTitle>
              <ui.field.FieldDescription>Shown to people who answer.</ui.field.FieldDescription>
            </ui.field.FieldContent>
            <ui.input.Input placeholder="name@example.com" aria-label="Reply address" />
          </ui.field.Field>
          <ui.field.FieldSeparator>or</ui.field.FieldSeparator>
          <ui.field.Field data-invalid>
            <ui.field.FieldLabel htmlFor={`${side}-more-field-name`}>Name</ui.field.FieldLabel>
            <ui.input.Input id={`${side}-more-field-name`} aria-invalid />
            <ui.field.FieldError>Enter a name.</ui.field.FieldError>
          </ui.field.Field>
        </ui.field.FieldGroup>
      </ui.field.FieldSet>
      <ui.field.FieldSet>
        <ui.field.FieldLegend variant="label">A legend in label size</ui.field.FieldLegend>
        <ui.field.Field orientation="horizontal">
          <ui.checkbox.Checkbox id={`${side}-more-field-terms`} />
          <ui.field.FieldLabel htmlFor={`${side}-more-field-terms`}>
            Accept the terms
          </ui.field.FieldLabel>
        </ui.field.Field>
      </ui.field.FieldSet>
    </div>
  ),

  avatar: (ui) => (
    <div className="flex flex-wrap items-center gap-4">
      <ui.avatar.Avatar>
        <ui.avatar.AvatarImage src={PORTRAIT} alt="Sample user" />
        <ui.avatar.AvatarFallback>SU</ui.avatar.AvatarFallback>
        <ui.avatar.AvatarBadge />
      </ui.avatar.Avatar>
      <ui.avatar.Avatar size="lg">
        <ui.avatar.AvatarFallback>LG</ui.avatar.AvatarFallback>
        <ui.avatar.AvatarBadge>
          <PlusIcon />
        </ui.avatar.AvatarBadge>
      </ui.avatar.Avatar>
      <ui.avatar.AvatarGroup>
        <ui.avatar.Avatar>
          <ui.avatar.AvatarFallback>A</ui.avatar.AvatarFallback>
        </ui.avatar.Avatar>
        <ui.avatar.Avatar>
          <ui.avatar.AvatarFallback>B</ui.avatar.AvatarFallback>
        </ui.avatar.Avatar>
        <ui.avatar.AvatarGroupCount>+3</ui.avatar.AvatarGroupCount>
      </ui.avatar.AvatarGroup>
    </div>
  ),

  table: (ui) => (
    <ui.table.Table>
      <ui.table.TableCaption>Invoices from this month</ui.table.TableCaption>
      <ui.table.TableHeader>
        <ui.table.TableRow>
          <ui.table.TableHead>Invoice</ui.table.TableHead>
          <ui.table.TableHead className="text-right">Amount</ui.table.TableHead>
        </ui.table.TableRow>
      </ui.table.TableHeader>
      <ui.table.TableBody>
        <ui.table.TableRow>
          <ui.table.TableCell>INV-001</ui.table.TableCell>
          <ui.table.TableCell className="text-right">$250.00</ui.table.TableCell>
        </ui.table.TableRow>
        <ui.table.TableRow>
          <ui.table.TableCell>INV-002</ui.table.TableCell>
          <ui.table.TableCell className="text-right">$150.00</ui.table.TableCell>
        </ui.table.TableRow>
      </ui.table.TableBody>
      <ui.table.TableFooter>
        <ui.table.TableRow>
          <ui.table.TableCell>Total</ui.table.TableCell>
          <ui.table.TableCell className="text-right">$400.00</ui.table.TableCell>
        </ui.table.TableRow>
      </ui.table.TableFooter>
    </ui.table.Table>
  ),

  empty: (ui) => (
    <ui.empty.Empty className="border">
      <ui.empty.EmptyHeader>
        <ui.empty.EmptyMedia>
          <FileIcon />
        </ui.empty.EmptyMedia>
        <ui.empty.EmptyTitle>No files yet</ui.empty.EmptyTitle>
        <ui.empty.EmptyDescription>Upload a file to see it here.</ui.empty.EmptyDescription>
      </ui.empty.EmptyHeader>
      <ui.empty.EmptyContent>
        <ui.button.Button size="sm">Upload</ui.button.Button>
      </ui.empty.EmptyContent>
    </ui.empty.Empty>
  ),

  item: (ui) => (
    <ui.item.ItemGroup>
      <ui.item.Item>
        <ui.item.ItemMedia>
          <FileIcon />
        </ui.item.ItemMedia>
        <ui.item.ItemContent>
          <ui.item.ItemTitle>Default item</ui.item.ItemTitle>
          <ui.item.ItemDescription>Default media and an action.</ui.item.ItemDescription>
        </ui.item.ItemContent>
        <ui.item.ItemActions>
          <ui.button.Button size="sm" variant="outline">
            Open
          </ui.button.Button>
        </ui.item.ItemActions>
      </ui.item.Item>
      <ui.item.ItemSeparator />
      <ui.item.Item variant="muted" size="sm">
        <ui.item.ItemHeader>Header</ui.item.ItemHeader>
        <ui.item.ItemMedia variant="image">
          <img src={PORTRAIT} alt="" />
        </ui.item.ItemMedia>
        <ui.item.ItemContent>
          <ui.item.ItemTitle>Muted and small</ui.item.ItemTitle>
          <ui.item.ItemDescription>Image media, header and footer.</ui.item.ItemDescription>
        </ui.item.ItemContent>
        <ui.item.ItemFooter>Footer</ui.item.ItemFooter>
      </ui.item.Item>
      <ui.item.Item variant="outline" size="xs">
        <ui.item.ItemContent>
          <ui.item.ItemTitle>Outline and extra small</ui.item.ItemTitle>
        </ui.item.ItemContent>
      </ui.item.Item>
    </ui.item.ItemGroup>
  ),

  breadcrumb: (ui) => (
    <ui.breadcrumb.Breadcrumb>
      <ui.breadcrumb.BreadcrumbList>
        <ui.breadcrumb.BreadcrumbItem>
          <ui.breadcrumb.BreadcrumbLink href="#home">Home</ui.breadcrumb.BreadcrumbLink>
        </ui.breadcrumb.BreadcrumbItem>
        <ui.breadcrumb.BreadcrumbSeparator />
        <ui.breadcrumb.BreadcrumbItem>
          <ui.breadcrumb.BreadcrumbEllipsis />
        </ui.breadcrumb.BreadcrumbItem>
        <ui.breadcrumb.BreadcrumbSeparator />
        <ui.breadcrumb.BreadcrumbItem>
          <ui.breadcrumb.BreadcrumbPage>Button</ui.breadcrumb.BreadcrumbPage>
        </ui.breadcrumb.BreadcrumbItem>
      </ui.breadcrumb.BreadcrumbList>
    </ui.breadcrumb.Breadcrumb>
  ),

  pagination: (ui) => (
    <ui.pagination.Pagination>
      <ui.pagination.PaginationContent>
        <ui.pagination.PaginationItem>
          <ui.pagination.PaginationLink href="#1">1</ui.pagination.PaginationLink>
        </ui.pagination.PaginationItem>
        <ui.pagination.PaginationItem>
          <ui.pagination.PaginationEllipsis />
        </ui.pagination.PaginationItem>
        <ui.pagination.PaginationItem>
          <ui.pagination.PaginationLink href="#8" isActive>
            8
          </ui.pagination.PaginationLink>
        </ui.pagination.PaginationItem>
      </ui.pagination.PaginationContent>
    </ui.pagination.Pagination>
  ),

  bubble: (ui) => (
    <ui.bubble.BubbleGroup>
      {BUBBLE_VARIANTS.map((variant, index) => (
        <ui.bubble.Bubble key={variant} variant={variant} align={index % 2 === 0 ? "start" : "end"}>
          <ui.bubble.BubbleContent>The {variant} variant.</ui.bubble.BubbleContent>
        </ui.bubble.Bubble>
      ))}
      <ui.bubble.Bubble variant="muted">
        <ui.bubble.BubbleContent>Reactions under the bubble, at its end.</ui.bubble.BubbleContent>
        <ui.bubble.BubbleReactions>
          <ThumbsUpIcon className="size-3" />2
        </ui.bubble.BubbleReactions>
      </ui.bubble.Bubble>
      <ui.bubble.Bubble variant="muted" align="end">
        <ui.bubble.BubbleContent>Reactions above the bubble, at its start.</ui.bubble.BubbleContent>
        <ui.bubble.BubbleReactions side="top" align="start">
          <ThumbsUpIcon className="size-3" />1
        </ui.bubble.BubbleReactions>
      </ui.bubble.Bubble>
    </ui.bubble.BubbleGroup>
  ),
};

/** Adds the block above to each demo that has one, on both sides. */
export function withMoreVariants(demos: ComponentDemo[]): ComponentDemo[] {
  return demos.map((demo) => {
    const more = MORE_VARIANTS[demo.name];
    if (!more) return demo;
    return {
      ...demo,
      renderUpstream: () => (
        <div className="space-y-6">
          {demo.renderUpstream()}
          {more(upstream, "upstream")}
        </div>
      ),
      renderTidy: () => (
        <div className="space-y-6">
          {demo.renderTidy()}
          {more(tidy, "tidy")}
        </div>
      ),
    };
  });
}
