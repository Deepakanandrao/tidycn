import type { ComponentProps, CSSProperties, MouseEvent, ReactNode } from "react";
import {
  CalendarIcon,
  ChartBarIcon,
  ChevronsUpDownIcon,
  FileCodeIcon,
  FolderIcon,
  GalleryVerticalEndIcon,
  HomeIcon,
  InboxIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SettingsIcon,
  StarIcon,
  TargetIcon,
  TriangleAlertIcon,
  UserIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import * as TidyCarousel from "../../../../registry/ui/carousel";
import * as TidyChart from "../../../../registry/ui/chart";
import * as TidyCodeBlock from "../../../../registry/ui/code-block";
import * as TidyResizable from "../../../../registry/ui/resizable";
import * as TidySidebar from "../../../../registry/ui/sidebar";
import * as UpstreamCarousel from "../upstream/carousel";
import * as UpstreamChart from "../upstream/chart";
import * as UpstreamCodeBlock from "../upstream/code-block";
import * as UpstreamResizable from "../upstream/resizable";
import * as UpstreamSidebar from "../upstream/sidebar";
import { demoPair, type ComponentDemo } from "./types";

/** Demo links go nowhere: the playground routes on the URL hash. */
const stay = (event: MouseEvent) => event.preventDefault();

function Caption({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

/* ------------------------------------------------------------------ carousel */

// Embla animates a scroll with its own physics loop. A duration of 0 jumps to
// the target slide, so the comparison never reads a slide in mid-flight.
const INSTANT_SCROLL = { duration: 0 };

const SLIDES = ["1", "2", "3", "4", "5"];

/* --------------------------------------------------------------------- chart */

const TRAFFIC = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
];

const TRAFFIC_CONFIG = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", theme: { light: "var(--chart-2)", dark: "var(--chart-3)" } },
};

const VISITS = [
  { day: "Mon", visits: 120 },
  { day: "Tue", visits: 210 },
  { day: "Wed", visits: 160 },
  { day: "Thu", visits: 280 },
  { day: "Fri", visits: 240 },
];

const VISITS_CONFIG = {
  visits: { label: "Visits", color: "var(--chart-1)" },
};

const BROWSERS = [
  { browser: "chrome", visitors: 300, fill: "var(--color-chrome)" },
  { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
  { browser: "firefox", visitors: 250, fill: "var(--color-firefox)" },
  { browser: "edge", visitors: 150, fill: "var(--color-edge)" },
];

const BROWSERS_CONFIG = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--chart-1)" },
  safari: { label: "Safari", color: "var(--chart-2)" },
  firefox: { label: "Firefox", color: "var(--chart-3)" },
  edge: { label: "Edge", color: "var(--chart-4)" },
};

const SKILLS = [
  { skill: "Design", current: 86, target: 70 },
  { skill: "Research", current: 60, target: 80 },
  { skill: "Writing", current: 74, target: 65 },
  { skill: "Code", current: 92, target: 85 },
  { skill: "Testing", current: 55, target: 75 },
  { skill: "Support", current: 68, target: 60 },
];

const SKILLS_CONFIG = {
  current: { label: "Current", color: "var(--chart-1)" },
  target: { label: "Target", color: "var(--chart-2)", icon: TargetIcon },
};

/* ------------------------------------------------------------------- sidebar */

type SidebarModules = { sidebar: typeof UpstreamSidebar };

/**
 * A sidebar is fixed to the viewport. The transform makes this box the
 * containing block of its fixed children, so the sidebar stays in the demo.
 */
function SidebarFrame({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <Caption>{label}</Caption>
      <div
        className={`relative overflow-clip rounded-lg border ${className}`}
        style={{ transform: "translateZ(0)" }}
      >
        {children}
      </div>
    </div>
  );
}

/** A short sidebar for the variant, side and collapsible examples. */
function compactSidebar(
  { sidebar: s }: SidebarModules,
  title: string,
  props: ComponentProps<SidebarModules["sidebar"]["Sidebar"]>
) {
  return (
    <s.Sidebar {...props}>
      <s.SidebarHeader>
        <s.SidebarMenu>
          <s.SidebarMenuItem>
            <s.SidebarMenuButton>
              <GalleryVerticalEndIcon />
              <span>{title}</span>
            </s.SidebarMenuButton>
          </s.SidebarMenuItem>
        </s.SidebarMenu>
      </s.SidebarHeader>
      <s.SidebarContent>
        <s.SidebarGroup>
          <s.SidebarGroupLabel>Pages</s.SidebarGroupLabel>
          <s.SidebarGroupContent>
            <s.SidebarMenu>
              <s.SidebarMenuItem>
                <s.SidebarMenuButton isActive>
                  <HomeIcon />
                  <span>Overview</span>
                </s.SidebarMenuButton>
              </s.SidebarMenuItem>
              <s.SidebarMenuItem>
                <s.SidebarMenuButton>
                  <SettingsIcon />
                  <span>Settings</span>
                </s.SidebarMenuButton>
              </s.SidebarMenuItem>
            </s.SidebarMenu>
          </s.SidebarGroupContent>
        </s.SidebarGroup>
      </s.SidebarContent>
      {props.collapsible === "none" ? null : <s.SidebarRail />}
    </s.Sidebar>
  );
}

function compactInset({ sidebar: s }: SidebarModules, title: string, toggle = true) {
  return (
    <s.SidebarInset>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
        {toggle ? <s.SidebarTrigger /> : null}
        <span className="text-sm font-medium">{title}</span>
      </header>
      <p className="p-4 text-sm text-muted-foreground">Page content sits beside the sidebar.</p>
    </s.SidebarInset>
  );
}

/* ---------------------------------------------------------------- code block */

// The light and dark colors of the shiki themes the registry highlighter uses.
const TOKEN_COLORS = {
  keyword: ["#D73A49", "#F97583"],
  entity: ["#6F42C1", "#B392F0"],
  string: ["#032F62", "#9ECBFF"],
  constant: ["#005CC5", "#79B8FF"],
  comment: ["#6A737D", "#6A737D"],
  text: ["#24292E", "#E1E4E8"],
} as const;

type TokenKind = keyof typeof TOKEN_COLORS;

/**
 * One highlighted token, in the markup the registry highlighter
 * (registry/lib/highlighter.tsx) produces. The tokens are written out here
 * because that highlighter loads shiki on demand, and the demo has to be
 * complete on its first render.
 */
function Token({ kind, children }: { kind: TokenKind; children: string }) {
  const [light, dark] = TOKEN_COLORS[kind];
  return (
    <span
      style={{ "--shiki-light": light, "--shiki-dark": dark } as CSSProperties}
      className="text-(--shiki-light) dark:text-(--shiki-dark)"
    >
      {children}
    </span>
  );
}

const GREETING: [TokenKind, string][][] = [
  [
    ["keyword", "export"],
    ["text", " "],
    ["keyword", "function"],
    ["text", " "],
    ["entity", "greet"],
    ["text", "(name"],
    ["keyword", ":"],
    ["text", " "],
    ["constant", "string"],
    ["text", ") {"],
  ],
  [
    ["text", "  "],
    ["keyword", "const"],
    ["text", " "],
    ["constant", "message"],
    ["text", " "],
    ["keyword", "="],
    ["text", " "],
    ["string", "`Hello, ${name}!`"],
  ],
  [],
  [
    ["text", "  "],
    ["comment", "// Printed once per visitor."],
  ],
  [
    ["text", "  console."],
    ["entity", "log"],
    ["text", "(message)"],
  ],
  [
    ["text", "  "],
    ["keyword", "return"],
    ["text", " message"],
  ],
  [["text", "}"]],
];

const GREETING_SOURCE = GREETING.map((line) => line.map(([, text]) => text).join("")).join("\n");

const DEPENDENCIES_DIFF = [
  '  "dependencies": {',
  '    "react": "^18.3.1",',
  '    "react": "^19.0.0",',
  '    "shiki": "^3.2.2"',
  "  }",
].join("\n");

const INSTALL_COMMAND = "pnpm dlx shadcn@latest add code-block";

const DEPLOY_COMMAND =
  "docker run --rm --name playground --publish 4610:4610 --env NODE_ENV=production --volume ./registry:/app/registry ghcr.io/example/playground:latest pnpm run preview";

const FETCH_COMMAND =
  'curl --silent --show-error --location --header "Accept: application/json" https://example.com/api/registry/components/code-block.json --output code-block.json';

const BUILD_ERROR = [
  "src/demos/more-layout.tsx:42:7",
  "Type 'number' is not assignable to type 'string'.",
  "Found 1 error in 1 file.",
].join("\n");

export const MORE_LAYOUT_DEMOS: ComponentDemo[] = [
  demoPair("carousel", "Carousel", { carousel: UpstreamCarousel }, { carousel: TidyCarousel }, ({ carousel: c }) => (
    <div className="grid grid-cols-2 items-start gap-6">
      <div className="grid min-w-0 gap-2">
        <Caption>Horizontal</Caption>
        <c.Carousel opts={INSTANT_SCROLL} aria-label="Featured slides" className="mx-12 my-12">
          <c.CarouselContent>
            {SLIDES.map((slide) => (
              <c.CarouselItem key={slide}>
                <div className="flex aspect-video items-center justify-center rounded-lg border bg-muted/40 text-3xl font-semibold">
                  {slide}
                </div>
              </c.CarouselItem>
            ))}
          </c.CarouselContent>
          <c.CarouselPrevious />
          <c.CarouselNext data-compare-click />
        </c.Carousel>
      </div>
      <div className="grid min-w-0 gap-2">
        <Caption>Vertical</Caption>
        <c.Carousel
          orientation="vertical"
          opts={INSTANT_SCROLL}
          aria-label="Stacked slides"
          className="mx-12 my-12"
        >
          <c.CarouselContent className="h-[146px]">
            {SLIDES.map((slide) => (
              <c.CarouselItem key={slide}>
                <div className="flex h-full items-center justify-center rounded-lg border bg-muted/40 text-3xl font-semibold">
                  {slide}
                </div>
              </c.CarouselItem>
            ))}
          </c.CarouselContent>
          <c.CarouselPrevious />
          <c.CarouselNext />
        </c.Carousel>
      </div>
    </div>
  )),

  demoPair("chart", "Chart", { chart: UpstreamChart }, { chart: TidyChart }, ({ chart: c }) => (
    <div className="grid gap-6">
      <div className="grid min-w-0 gap-2">
        <Caption>Bar chart with a grid, axes, a reference line, a legend and a dashed tooltip indicator</Caption>
        <c.ChartContainer config={TRAFFIC_CONFIG} className="h-[240px] w-full" data-compare-click>
          <BarChart accessibilityLayer data={TRAFFIC}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={32} />
            <ReferenceLine y={200} />
            <c.ChartTooltip isAnimationActive={false} content={<c.ChartTooltipContent indicator="dashed" />} />
            <c.ChartLegend content={<c.ChartLegendContent />} />
            <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} isAnimationActive={false} />
            <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} isAnimationActive={false} />
          </BarChart>
        </c.ChartContainer>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="grid min-w-0 content-start gap-2">
          <Caption>Line chart, line tooltip indicator</Caption>
          <c.ChartContainer config={VISITS_CONFIG} className="w-full" data-compare-click>
            <LineChart accessibilityLayer data={VISITS} margin={{ top: 8, right: 24, left: 24 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} tickMargin={8} axisLine={false} />
              <c.ChartTooltip isAnimationActive={false} content={<c.ChartTooltipContent indicator="line" />} />
              <Line
                dataKey="visits"
                type="monotone"
                stroke="var(--color-visits)"
                strokeWidth={2}
                dot
                isAnimationActive={false}
              />
            </LineChart>
          </c.ChartContainer>
        </div>
        <div className="grid min-w-0 content-start gap-2">
          <Caption>Pie chart, dot tooltip indicator without a label</Caption>
          <c.ChartContainer config={BROWSERS_CONFIG} className="w-full" data-compare-click>
            <PieChart accessibilityLayer>
              <c.ChartTooltip
                isAnimationActive={false}
                content={<c.ChartTooltipContent hideLabel nameKey="browser" />}
              />
              <Pie data={BROWSERS} dataKey="visitors" nameKey="browser" isAnimationActive={false} />
              <c.ChartLegend content={<c.ChartLegendContent nameKey="browser" />} />
            </PieChart>
          </c.ChartContainer>
        </div>
        <div className="grid min-w-0 content-start gap-2">
          <Caption>Radar chart, legend on top with an icon</Caption>
          <c.ChartContainer config={SKILLS_CONFIG} className="h-[240px] w-full">
            <RadarChart accessibilityLayer data={SKILLS}>
              <c.ChartLegend verticalAlign="top" content={<c.ChartLegendContent />} />
              <PolarAngleAxis dataKey="skill" />
              <PolarGrid />
              <Radar dataKey="current" fill="var(--color-current)" fillOpacity={0.5} isAnimationActive={false} />
              <Radar dataKey="target" fill="var(--color-target)" fillOpacity={0.3} isAnimationActive={false} />
            </RadarChart>
          </c.ChartContainer>
        </div>
        <div className="grid min-w-0 content-start gap-2">
          <Caption>Radial bar chart with a background track</Caption>
          <c.ChartContainer config={BROWSERS_CONFIG} className="mx-auto aspect-square h-[240px]">
            <RadialBarChart accessibilityLayer data={BROWSERS} innerRadius={28} outerRadius={104}>
              <RadialBar dataKey="visitors" background isAnimationActive={false} />
            </RadialBarChart>
          </c.ChartContainer>
        </div>
      </div>
    </div>
  )),

  demoPair(
    "resizable",
    "Resizable",
    { resizable: UpstreamResizable },
    { resizable: TidyResizable },
    ({ resizable: r }) => (
      <div className="h-[300px] overflow-hidden rounded-lg border">
        <r.ResizablePanelGroup orientation="horizontal">
          <r.ResizablePanel defaultSize="25%" minSize="15%">
            <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Files</div>
          </r.ResizablePanel>
          <r.ResizableHandle withHandle data-compare-click />
          <r.ResizablePanel defaultSize="50%" minSize="30%">
            <r.ResizablePanelGroup orientation="vertical">
              <r.ResizablePanel defaultSize="20%" minSize="15%">
                <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Toolbar</div>
              </r.ResizablePanel>
              <r.ResizableHandle />
              <r.ResizablePanel defaultSize="50%" minSize="20%">
                <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Editor</div>
              </r.ResizablePanel>
              <r.ResizableHandle withHandle />
              <r.ResizablePanel defaultSize="30%" minSize="15%">
                <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Console</div>
              </r.ResizablePanel>
            </r.ResizablePanelGroup>
          </r.ResizablePanel>
          <r.ResizableHandle />
          <r.ResizablePanel defaultSize="25%" minSize="15%">
            <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Preview</div>
          </r.ResizablePanel>
        </r.ResizablePanelGroup>
      </div>
    )
  ),

  demoPair("sidebar", "Sidebar", { sidebar: UpstreamSidebar }, { sidebar: TidySidebar }, (ui) => {
    const s = ui.sidebar;
    return (
      <div className="grid gap-6">
        <SidebarFrame label="Collapses to icons" className="h-[640px]">
          <s.SidebarProvider className="h-full min-h-0">
            <s.Sidebar collapsible="icon" className="h-full">
              <s.SidebarHeader>
                <s.SidebarMenu>
                  <s.SidebarMenuItem>
                    <s.SidebarMenuButton size="lg" tooltip="Acme Inc">
                      <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                        <GalleryVerticalEndIcon />
                      </div>
                      <div className="grid flex-1 text-left leading-tight">
                        <span className="truncate font-medium">Acme Inc</span>
                        <span className="truncate text-xs">Enterprise</span>
                      </div>
                    </s.SidebarMenuButton>
                    <s.SidebarMenuAction aria-label="Switch workspace">
                      <ChevronsUpDownIcon />
                    </s.SidebarMenuAction>
                  </s.SidebarMenuItem>
                </s.SidebarMenu>
                <s.SidebarInput placeholder="Search" aria-label="Search" />
              </s.SidebarHeader>
              <s.SidebarSeparator />
              <s.SidebarContent>
                <s.SidebarGroup>
                  <s.SidebarGroupLabel>Workspace</s.SidebarGroupLabel>
                  <s.SidebarGroupAction aria-label="Add project">
                    <PlusIcon />
                  </s.SidebarGroupAction>
                  <s.SidebarGroupContent>
                    <s.SidebarMenu>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuButton isActive tooltip="Dashboard">
                          <HomeIcon />
                          <span>Dashboard</span>
                        </s.SidebarMenuButton>
                        <s.SidebarMenuAction showOnHover aria-label="Pin dashboard">
                          <StarIcon />
                        </s.SidebarMenuAction>
                      </s.SidebarMenuItem>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuButton tooltip={{ children: "Inbox" }}>
                          <InboxIcon />
                          <span>Inbox</span>
                        </s.SidebarMenuButton>
                        <s.SidebarMenuBadge>24</s.SidebarMenuBadge>
                      </s.SidebarMenuItem>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuButton>
                          <FolderIcon />
                          <span>Projects</span>
                        </s.SidebarMenuButton>
                        <s.SidebarMenuAction aria-label="Project options">
                          <MoreHorizontalIcon />
                        </s.SidebarMenuAction>
                        <s.SidebarMenuSub>
                          <s.SidebarMenuSubItem>
                            <s.SidebarMenuSubButton href="#website" isActive onClick={stay}>
                              <span>Website</span>
                            </s.SidebarMenuSubButton>
                          </s.SidebarMenuSubItem>
                          <s.SidebarMenuSubItem>
                            <s.SidebarMenuSubButton href="#mobile-app" size="sm" onClick={stay}>
                              <span>Mobile app</span>
                            </s.SidebarMenuSubButton>
                          </s.SidebarMenuSubItem>
                        </s.SidebarMenuSub>
                      </s.SidebarMenuItem>
                    </s.SidebarMenu>
                  </s.SidebarGroupContent>
                </s.SidebarGroup>
                <s.SidebarGroup>
                  <s.SidebarGroupLabel>Shortcuts</s.SidebarGroupLabel>
                  <s.SidebarGroupContent>
                    <s.SidebarMenu>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuButton size="sm">
                          <CalendarIcon />
                          <span>Calendar</span>
                        </s.SidebarMenuButton>
                        <s.SidebarMenuAction aria-label="Calendar options">
                          <MoreHorizontalIcon />
                        </s.SidebarMenuAction>
                      </s.SidebarMenuItem>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuButton size="sm" isActive>
                          <ChartBarIcon />
                          <span>Reports</span>
                        </s.SidebarMenuButton>
                        <s.SidebarMenuBadge>5</s.SidebarMenuBadge>
                      </s.SidebarMenuItem>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuButton variant="outline">
                          <SettingsIcon />
                          <span>Settings</span>
                        </s.SidebarMenuButton>
                      </s.SidebarMenuItem>
                    </s.SidebarMenu>
                  </s.SidebarGroupContent>
                </s.SidebarGroup>
                <s.SidebarGroup>
                  <s.SidebarGroupLabel>Loading</s.SidebarGroupLabel>
                  <s.SidebarGroupContent>
                    <s.SidebarMenu>
                      {/*
                        The skeleton sets a random --skeleton-width inline. An important
                        declaration wins over an inline style, so these pin the width.
                      */}
                      <s.SidebarMenuItem>
                        <s.SidebarMenuSkeleton
                          showIcon
                          className="[&>[data-sidebar=menu-skeleton-text]]:[--skeleton-width:70%]!"
                        />
                      </s.SidebarMenuItem>
                      <s.SidebarMenuItem>
                        <s.SidebarMenuSkeleton className="[&>[data-sidebar=menu-skeleton-text]]:[--skeleton-width:55%]!" />
                      </s.SidebarMenuItem>
                    </s.SidebarMenu>
                  </s.SidebarGroupContent>
                </s.SidebarGroup>
              </s.SidebarContent>
              <s.SidebarFooter>
                <s.SidebarMenu>
                  <s.SidebarMenuItem>
                    <s.SidebarMenuButton size="lg" variant="outline">
                      <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                        <UserIcon />
                      </div>
                      <div className="grid flex-1 text-left leading-tight">
                        <span className="truncate font-medium">Jane Doe</span>
                        <span className="truncate text-xs">jane@example.com</span>
                      </div>
                    </s.SidebarMenuButton>
                    <s.SidebarMenuBadge>2</s.SidebarMenuBadge>
                  </s.SidebarMenuItem>
                </s.SidebarMenu>
              </s.SidebarFooter>
              <s.SidebarRail />
            </s.Sidebar>
            <s.SidebarInset>
              <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
                <s.SidebarTrigger />
                <span className="text-sm font-medium">Dashboard</span>
              </header>
              <div className="grid gap-3 p-4">
                <div className="h-24 rounded-lg bg-muted/50" />
                <div className="h-40 rounded-lg bg-muted/50" />
              </div>
            </s.SidebarInset>
          </s.SidebarProvider>
        </SidebarFrame>

        <SidebarFrame label="Floating, slides off the canvas" className="h-[208px]">
          <s.SidebarProvider className="h-full min-h-0">
            {compactSidebar(ui, "Floating", { variant: "floating", className: "h-full" })}
            {compactInset(ui, "Floating")}
          </s.SidebarProvider>
        </SidebarFrame>

        <SidebarFrame label="Inset, collapses to icons" className="h-[208px]">
          <s.SidebarProvider className="h-full min-h-0">
            {compactSidebar(ui, "Inset", { variant: "inset", collapsible: "icon", className: "h-full" })}
            {compactInset(ui, "Inset")}
          </s.SidebarProvider>
        </SidebarFrame>

        {/* This one keeps the viewport height the sidebar ships with; the frame clips it. */}
        <SidebarFrame label="On the right, slides off the canvas" className="h-[208px]">
          <s.SidebarProvider>
            {compactInset(ui, "Right side")}
            {compactSidebar(ui, "Right side", { side: "right" })}
          </s.SidebarProvider>
        </SidebarFrame>

        <SidebarFrame label="Not collapsible" className="h-[208px]">
          <s.SidebarProvider className="h-full min-h-0">
            {compactSidebar(ui, "Static", { collapsible: "none" })}
            {compactInset(ui, "Static", false)}
          </s.SidebarProvider>
        </SidebarFrame>
      </div>
    );
  }),

  // The copy buttons carry no data-compare-click. A click shows the "Copied"
  // state for two seconds, and that timer can end between two snapshots.
  demoPair(
    "code-block",
    "Code Block",
    { codeBlock: UpstreamCodeBlock },
    { codeBlock: TidyCodeBlock },
    ({ codeBlock: cb }) => (
      <div className="grid gap-6">
        <div className="grid min-w-0 gap-2">
          <Caption>Header, line numbers, a highlighted line and a footer</Caption>
          <cb.CodeBlock>
            <cb.CodeBlockHeader>
              <cb.CodeBlockTitle>
                <FileCodeIcon />
                greeting.ts
              </cb.CodeBlockTitle>
              <cb.CodeBlockActions>
                <cb.CodeBlockCopyButton value={GREETING_SOURCE} />
              </cb.CodeBlockActions>
            </cb.CodeBlockHeader>
            <cb.CodeBlockContent lineNumbers>
              {GREETING.map((line, index) => (
                <cb.CodeBlockLine key={index} variant={index === 4 ? "highlighted" : "default"}>
                  {line.map(([kind, text], position) => (
                    <Token key={position} kind={kind}>
                      {text}
                    </Token>
                  ))}
                </cb.CodeBlockLine>
              ))}
            </cb.CodeBlockContent>
            <cb.CodeBlockFooter>TypeScript, 7 lines</cb.CodeBlockFooter>
          </cb.CodeBlock>
        </div>

        <div className="grid min-w-0 gap-2">
          <Caption>Small, with added and removed lines</Caption>
          <cb.CodeBlock size="sm">
            <cb.CodeBlockHeader>
              <cb.CodeBlockTitle>package.json</cb.CodeBlockTitle>
              <cb.CodeBlockActions>
                <cb.CodeBlockCopyButton value={DEPENDENCIES_DIFF} />
              </cb.CodeBlockActions>
            </cb.CodeBlockHeader>
            <cb.CodeBlockContent lineNumbers startLine={12}>
              <cb.CodeBlockLine>{'  "dependencies": {'}</cb.CodeBlockLine>
              <cb.CodeBlockLine variant="removed">{'    "react": "^18.3.1",'}</cb.CodeBlockLine>
              <cb.CodeBlockLine variant="added">{'    "react": "^19.0.0",'}</cb.CodeBlockLine>
              <cb.CodeBlockLine>{'    "shiki": "^3.2.2"'}</cb.CodeBlockLine>
              <cb.CodeBlockLine>{"  }"}</cb.CodeBlockLine>
            </cb.CodeBlockContent>
            <cb.CodeBlockFooter>1 addition, 1 removal</cb.CodeBlockFooter>
          </cb.CodeBlock>
        </div>

        <div className="grid min-w-0 gap-2">
          <Caption>Wrapped, with a copy button that shows on hover or focus</Caption>
          <cb.CodeBlock>
            <cb.CodeBlockActions>
              <cb.CodeBlockCopyButton value={DEPLOY_COMMAND} />
            </cb.CodeBlockActions>
            <cb.CodeBlockContent wrap>{DEPLOY_COMMAND}</cb.CodeBlockContent>
          </cb.CodeBlock>
        </div>

        <div className="grid min-w-0 gap-2">
          <Caption>Small, one line</Caption>
          <cb.CodeBlock size="sm">
            <cb.CodeBlockActions>
              <cb.CodeBlockCopyButton value={INSTALL_COMMAND} />
            </cb.CodeBlockActions>
            <cb.CodeBlockContent>{INSTALL_COMMAND}</cb.CodeBlockContent>
          </cb.CodeBlock>
        </div>

        <div className="grid min-w-0 gap-2">
          <Caption>A long line scrolls sideways</Caption>
          <cb.CodeBlock>
            <cb.CodeBlockContent>{FETCH_COMMAND}</cb.CodeBlockContent>
          </cb.CodeBlock>
        </div>

        <div className="grid min-w-0 gap-2">
          <Caption>Destructive</Caption>
          <cb.CodeBlock variant="destructive">
            <cb.CodeBlockHeader>
              <cb.CodeBlockTitle>
                <TriangleAlertIcon />
                Build failed
              </cb.CodeBlockTitle>
            </cb.CodeBlockHeader>
            <cb.CodeBlockContent lineNumbers>{BUILD_ERROR}</cb.CodeBlockContent>
            <cb.CodeBlockFooter>Exit code 1</cb.CodeBlockFooter>
          </cb.CodeBlock>
        </div>
      </div>
    )
  ),
];
