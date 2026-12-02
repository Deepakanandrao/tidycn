import { CheckIcon, CopyIcon, MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import { useMemo, useState } from "react";
import classesJson from "../../../classes.json";
import mappingJson from "../../../mapping.json";
import { Button } from "../../../registry/ui/button";
import { Input } from "../../../registry/ui/input";
import {
  ClassReferenceTable,
  type ClassDocEntry,
  type ClassKind,
} from "./components/ClassReferenceTable";
import { CssComparisonView } from "./components/CssComparisonView";
import { HomePage } from "./components/HomePage";
import { SideBySideDiff } from "./components/SideBySideDiff";
import { SiteFooter } from "./components/SiteFooter";
import {
  ALL_DEMOS,
  COMPONENT_GROUPS,
  DEMOS_BY_NAME,
  getComponentCategory,
  type ComponentCategory,
} from "./demos";

const tidyTsxModules = import.meta.glob("../../../registry/ui/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const tidyCssModules = import.meta.glob("../../../registry/styles/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const upstreamTsxModules = import.meta.glob("./upstream/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

interface ComponentMeta {
  title: string;
  description: string;
}

const COMPONENTS = mappingJson.components as Record<string, ComponentMeta>;
const ALL_NAMES = Object.keys(COMPONENTS).sort();
const ALL_CLASS_DOCS = (classesJson as { classes: ClassDocEntry[] }).classes;
const TOTAL_ALIASES = (classesJson as { totalAliases: number }).totalAliases;

const CLASS_DOCS_BY_COMPONENT: Record<string, ClassDocEntry[]> = {};
for (const entry of ALL_CLASS_DOCS) {
  (CLASS_DOCS_BY_COMPONENT[entry.component] ??= []).push(entry);
}

function getFileText(modules: Record<string, string>, name: string, ext: string): string {
  const suffix = `/${name}.${ext}`;
  const key = Object.keys(modules).find((k) => k.endsWith(suffix));
  return key ? modules[key] : "";
}

const DEMO_COUNT_BY_CATEGORY: Record<ComponentCategory, number> = Object.fromEntries(
  COMPONENT_GROUPS.map((group) => [
    group.id,
    ALL_DEMOS.filter((d) => d.category === group.id).length,
  ])
) as Record<ComponentCategory, number>;

const KIND_FILTERS: Array<"all" | ClassKind> = [
  "all",
  "base",
  "variant",
  "slot",
  "modifier",
];

export function App() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<"home" | "gallery" | "inspector" | "classes">("home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ComponentCategory>("All");
  const [selectedName, setSelectedName] = useState<string>("button");
  const [highlightedClass, setHighlightedClass] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<"diff" | "css">("diff");
  const [classKindFilter, setClassKindFilter] = useState<"all" | ClassKind>("all");
  const [copied, setCopied] = useState(false);

  const groupedSidebar = useMemo(() => {
    const q = search.trim().toLowerCase();
    const knownInGroups = new Set(COMPONENT_GROUPS.flatMap((g) => g.components));
    const uncategorized = ALL_NAMES.filter((name) => !knownInGroups.has(name));

    const groups = COMPONENT_GROUPS.map((group) => {
      const matched = group.components.filter((name) => {
        if (!COMPONENTS[name]) return false;
        if (!q) return true;
        return (
          name.toLowerCase().includes(q) ||
          COMPONENTS[name].title.toLowerCase().includes(q) ||
          group.id.toLowerCase().includes(q)
        );
      });
      return { ...group, matched };
    }).filter((g) => g.matched.length > 0);

    if (uncategorized.length > 0) {
      const matched = uncategorized.filter(
        (name) =>
          !q ||
          name.toLowerCase().includes(q) ||
          COMPONENTS[name].title.toLowerCase().includes(q)
      );
      if (matched.length > 0) {
        groups.push({
          id: "Layout & Surfaces",
          description: "Additional components",
          components: uncategorized,
          matched,
        });
      }
    }

    return groups;
  }, [search]);

  const filteredDemos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_DEMOS.filter((demo) => {
      if (category !== "All" && demo.category !== category) return false;
      if (!q) return true;
      return (
        demo.name.toLowerCase().includes(q) ||
        demo.title.toLowerCase().includes(q) ||
        demo.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const filteredAllClasses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CLASS_DOCS.filter((entry) => {
      if (classKindFilter !== "all" && entry.kind !== classKindFilter) return false;
      if (!q) return true;
      return (
        entry.className.toLowerCase().includes(q) ||
        entry.aliases.some((a) => a.toLowerCase().includes(q)) ||
        entry.component.toLowerCase().includes(q) ||
        entry.componentTitle.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q)
      );
    });
  }, [search, classKindFilter]);

  const selectedMeta = COMPONENTS[selectedName] ?? COMPONENTS.button;
  const selectedCategory = getComponentCategory(selectedName);
  const selectedDemo = DEMOS_BY_NAME[selectedName];
  const selectedClassDocs = CLASS_DOCS_BY_COMPONENT[selectedName] ?? [];
  const installCmd = `npx shadcn@latest add Deepakanandrao/tidycn/${selectedName}`;

  const tidyCode = getFileText(tidyTsxModules, selectedName, "tsx");
  const cssCode = getFileText(tidyCssModules, selectedName, "css");
  const upstreamCode = getFileText(upstreamTsxModules, selectedName, "tsx");

  const selectComponent = (name: string) => {
    setSelectedName(name);
    setHighlightedClass(null);
    setView("inspector");
  };

  const copyCommand = () => {
    navigator.clipboard?.writeText(installCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Left Sidebar: All 64 Components Grouped into 8 Categories */}
        <aside className="w-68 shrink-0 border-r bg-card/40 flex flex-col h-screen sticky top-0">
          <div className="p-4 border-b space-y-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setView("home")}
                className="text-left hover:opacity-80 transition-opacity"
              >
                <h1 className="text-sm font-bold tracking-tight">TidyCN</h1>
                <p className="text-xs text-muted-foreground">
                  {ALL_NAMES.length} Base UI · {ALL_CLASS_DOCS.length} classes
                </p>
              </button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Toggle theme"
                onClick={() => setDark((d) => !d)}
              >
                {dark ? <SunIcon /> : <MoonIcon />}
              </Button>
            </div>
            <div className="relative">
              <SearchIcon className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  view === "classes"
                    ? "Search 427 classes or aliases..."
                    : "Filter 64 components..."
                }
                className="pl-8 h-8 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                size="xs"
                variant={view === "home" ? "default" : "outline"}
                onClick={() => setView("home")}
              >
                Home
              </Button>
              <Button
                size="xs"
                variant={view === "gallery" ? "default" : "outline"}
                onClick={() => setView("gallery")}
              >
                Gallery
              </Button>
              <Button
                size="xs"
                variant={view === "inspector" ? "default" : "outline"}
                onClick={() => setView("inspector")}
              >
                Inspector
              </Button>
              <Button
                size="xs"
                variant={view === "classes" ? "default" : "outline"}
                onClick={() => setView("classes")}
              >
                Classes
              </Button>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-6">
            {groupedSidebar.map((group) => (
              <div
                key={group.id}
                className="space-y-1.5 pt-4 border-t border-border/50 first:pt-0 first:border-t-0"
              >
                <div className="flex items-center justify-between px-2.5 text-xs font-bold text-muted-foreground">
                  <span>{group.id}</span>
                  <span className="font-mono font-normal opacity-75">
                    {group.matched.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {group.matched.map((name) => {
                    const hasDemo = Boolean(DEMOS_BY_NAME[name]);
                    const active = view === "inspector" && selectedName === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => selectComponent(name)}
                        className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                          active
                            ? "bg-primary text-primary-foreground font-medium"
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <span className="truncate">{name}</span>
                        {hasDemo && (
                          <span
                            title="Has interactive side-by-side preview"
                            className={`size-1.5 rounded-full shrink-0 ${
                              active ? "bg-primary-foreground" : "bg-emerald-500"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-6 md:p-8 flex flex-col">
          <div className="flex-1 space-y-6">
          {view === "home" && (
            <HomePage
              totalComponents={ALL_NAMES.length}
              totalLiveDemos={ALL_DEMOS.length}
              totalClasses={ALL_CLASS_DOCS.length}
              totalAliases={TOTAL_ALIASES}
              onOpenGallery={() => setView("gallery")}
              onOpenInspector={(name) => selectComponent(name ?? selectedName)}
              onOpenClasses={() => setView("classes")}
            />
          )}

          {view === "gallery" && (
            <>
              <header className="space-y-4 border-b pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">
                      Side-by-Side Live Gallery ({filteredDemos.length})
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Upstream shadcn Base UI (base-nova) vs TidyCN (.tcn-*). Select any category
                      below or click any of the 64 components in the grouped sidebar.
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setView("classes")}
                  >
                    Browse All {ALL_CLASS_DOCS.length} Classes →
                  </Button>
                </div>

                {/* 8-Group Category Filter Bar */}
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    size="xs"
                    variant={category === "All" ? "default" : "outline"}
                    onClick={() => setCategory("All")}
                  >
                    All ({ALL_DEMOS.length})
                  </Button>
                  {COMPONENT_GROUPS.map((group) => (
                    <Button
                      key={group.id}
                      size="xs"
                      variant={category === group.id ? "default" : "outline"}
                      onClick={() => setCategory(group.id)}
                    >
                      {group.id} ({DEMO_COUNT_BY_CATEGORY[group.id]})
                    </Button>
                  ))}
                </div>
              </header>

              <div className="space-y-8">
                {filteredDemos.map((demo) => (
                  <section key={demo.name} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2.5">
                        <h3 className="text-sm font-bold">{demo.title}</h3>
                        <span className="text-xs text-muted-foreground">
                          <strong className="font-semibold text-foreground">{demo.category}</strong>
                          {" · "}
                          {CLASS_DOCS_BY_COMPONENT[demo.name]?.length ?? 0} classes
                        </span>
                      </div>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => selectComponent(demo.name)}
                      >
                        Inspect Classes &amp; JSX Diff →
                      </Button>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-xl border p-5 space-y-3">
                        <div className="text-xs font-medium text-muted-foreground">
                          Upstream Base UI
                        </div>
                        <div>{demo.renderUpstream()}</div>
                      </div>
                      <div className="rounded-xl border p-5 space-y-3">
                        <div className="text-xs font-medium text-muted-foreground">
                          TidyCN (.tcn-*)
                        </div>
                        <div>{demo.renderTidy()}</div>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}

          {view === "inspector" && (
            <div className="space-y-6 max-w-7xl">
              <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="text-xl font-bold">{selectedMeta.title}</h2>
                    <span className="text-xs text-muted-foreground">
                      <strong className="font-mono font-bold text-foreground">{selectedName}</strong>
                      {" · "}
                      <strong className="font-semibold text-foreground">{selectedCategory}</strong>
                      {" · "}
                      {selectedClassDocs.length} classes
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedMeta.description}</p>
                </div>
                <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 text-xs font-mono">
                  <span className="truncate max-w-xs sm:max-w-md">{installCmd}</span>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label="Copy install command"
                    onClick={copyCommand}
                  >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                  </Button>
                </div>
              </header>

              {selectedDemo ? (
                <section className="space-y-3">
                  <h3 className="text-sm font-medium text-muted-foreground">
                    Live Side-by-Side Comparison
                  </h3>
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border p-5 space-y-3">
                      <div className="text-xs font-medium text-muted-foreground">
                        Upstream Base UI
                      </div>
                      <div>{selectedDemo.renderUpstream()}</div>
                    </div>
                    <div className="rounded-xl border p-5 space-y-3">
                      <div className="text-xs font-medium text-muted-foreground">
                        TidyCN (.tcn-*)
                      </div>
                      <div>{selectedDemo.renderTidy()}</div>
                    </div>
                  </div>
                </section>
              ) : (
                <div className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
                  This component is transformed, typechecked, and validated in{" "}
                  <code>registry.json</code>. Inspect its Class Reference table, side-by-side JSX
                  diff, and generated CSS below.
                </div>
              )}

              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Class Reference &amp; Bootstrap Aliases ({selectedClassDocs.length})
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Click any row to highlight that class in the JSX Diff and CSS Comparison below.
                    </p>
                  </div>
                  {highlightedClass && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => setHighlightedClass(null)}
                    >
                      Clear highlight (.{highlightedClass})
                    </Button>
                  )}
                </div>
                <ClassReferenceTable
                  entries={selectedClassDocs}
                  selectedClass={highlightedClass}
                  onSelectClass={setHighlightedClass}
                />
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="xs"
                    variant={codeTab === "diff" ? "default" : "outline"}
                    onClick={() => setCodeTab("diff")}
                  >
                    Side-by-Side JSX Diff (Upstream vs TidyCN)
                  </Button>
                  <Button
                    size="xs"
                    variant={codeTab === "css" ? "default" : "outline"}
                    onClick={() => setCodeTab("css")}
                  >
                    CSS Comparison (TidyCN CSS vs Upstream / Registry)
                  </Button>
                  </div>
                  {codeTab === "diff" ? (
                  <SideBySideDiff
                    componentName={selectedName}
                    upstreamCode={upstreamCode}
                    tidyCode={tidyCode}
                    highlightedClass={highlightedClass}
                  />
                  ) : (
                  <CssComparisonView
                    componentName={selectedName}
                    cssCode={cssCode}
                    entries={selectedClassDocs}
                    highlightedClass={highlightedClass}
                  />
                  )}
              </section>
            </div>
          )}

          {view === "classes" && (
            <div className="space-y-5 max-w-7xl">
              <header className="space-y-3 border-b pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">
                      TidyCN Class Reference ({filteredAllClasses.length} / {ALL_CLASS_DOCS.length})
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Complete human- and AI-readable dictionary of all {ALL_CLASS_DOCS.length}{" "}
                      <code className="font-bold text-foreground">.tcn-*</code> classes and{" "}
                      {TOTAL_ALIASES} Bootstrap/shadcn aliases. Also auto-generated to{" "}
                      <code className="font-bold text-foreground">CLASSES.md</code> and{" "}
                      <code className="font-bold text-foreground">classes.json</code>.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {KIND_FILTERS.map((kind) => (
                    <Button
                      key={kind}
                      size="xs"
                      variant={classKindFilter === kind ? "default" : "outline"}
                      onClick={() => setClassKindFilter(kind)}
                    >
                      {kind === "all" ? "All Types" : kind}
                    </Button>
                  ))}
                </div>
              </header>

              <ClassReferenceTable
                entries={filteredAllClasses}
                showComponentColumn
                onJumpToComponent={selectComponent}
              />
              </div>
              )}
              </div>
              <SiteFooter />
              </main>
      </div>
    </div>
  );
}
