import { CheckIcon, CopyIcon, MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import { useMemo, useState } from "react";
import mappingJson from "../../../mapping.json";
import { Badge } from "../../../registry/ui/badge";
import { Button } from "../../../registry/ui/button";
import { Input } from "../../../registry/ui/input";
import { ALL_DEMOS, DEMOS_BY_NAME, type DemoCategory } from "./demos";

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

interface RuleEntry {
  className: string;
  aliases?: string[];
  hash: string;
}

interface ComponentMeta {
  title: string;
  description: string;
  cva?: Record<
    string,
    {
      base: RuleEntry;
      variants?: Record<string, Record<string, RuleEntry>>;
    }
  >;
  slots: Record<string, RuleEntry>;
  modifiers?: Record<string, RuleEntry>;
}

const COMPONENTS = mappingJson.components as Record<string, ComponentMeta>;
const ALL_NAMES = Object.keys(COMPONENTS).sort();

function extractRules(meta: ComponentMeta): Array<{ label: string; selectors: string[] }> {
  const list: Array<{ label: string; selectors: string[] }> = [];
  const pushRule = (label: string, rule: RuleEntry) => {
    list.push({
      label,
      selectors: [`.${rule.className}`, ...(rule.aliases ?? []).map((a) => `.${a}`)],
    });
  };

  for (const [cvaName, cvaDef] of Object.entries(meta.cva ?? {})) {
    pushRule(`${cvaName}.base`, cvaDef.base);
    for (const [group, opts] of Object.entries(cvaDef.variants ?? {})) {
      for (const [opt, rule] of Object.entries(opts)) {
        pushRule(`${cvaName}.${group}.${opt}`, rule);
      }
    }
  }
  for (const [slot, rule] of Object.entries(meta.slots ?? {})) {
    pushRule(`slot:${slot}`, rule);
  }
  for (const [mod, rule] of Object.entries(meta.modifiers ?? {})) {
    pushRule(`mod:${mod}`, rule);
  }
  return list;
}

function getFileText(modules: Record<string, string>, name: string, ext: string): string {
  const suffix = `/${name}.${ext}`;
  const key = Object.keys(modules).find((k) => k.endsWith(suffix));
  return key ? modules[key] : "";
}

const GALLERY_CATEGORIES: Array<"All" | DemoCategory> = [
  "All",
  "Actions",
  "Forms",
  "Layout & Display",
  "Overlays & Navigation",
];

export function App() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<"gallery" | "inspector">("gallery");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | DemoCategory>("All");
  const [selectedName, setSelectedName] = useState<string>("button");
  const [codeTab, setCodeTab] = useState<"tidy" | "css" | "upstream">("tidy");
  const [copied, setCopied] = useState(false);

  const filteredNames = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ALL_NAMES;
    return ALL_NAMES.filter(
      (name) =>
        name.toLowerCase().includes(q) ||
        COMPONENTS[name].title.toLowerCase().includes(q)
    );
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

  const selectedMeta = COMPONENTS[selectedName] ?? COMPONENTS.button;
  const selectedDemo = DEMOS_BY_NAME[selectedName];
  const selectedRules = useMemo(() => extractRules(selectedMeta), [selectedMeta]);
  const installCmd = `npx shadcn@latest add Deepakanandrao/tidycn/${selectedName}`;

  const tidyCode = getFileText(tidyTsxModules, selectedName, "tsx");
  const cssCode = getFileText(tidyCssModules, selectedName, "css");
  const upstreamCode = getFileText(upstreamTsxModules, selectedName, "tsx");

  const copyCommand = () => {
    navigator.clipboard?.writeText(installCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Left Sidebar: All 64 Components */}
        <aside className="w-64 shrink-0 border-r bg-card/40 flex flex-col h-screen sticky top-0">
          <div className="p-4 border-b space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-base font-semibold tracking-tight">TidyCN</h1>
                <p className="text-xs text-muted-foreground">
                  {ALL_NAMES.length} Base UI · {ALL_DEMOS.length} Live Demos
                </p>
              </div>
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
                placeholder="Filter 64 components..."
                className="pl-8 h-8 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                size="xs"
                variant={view === "gallery" ? "default" : "outline"}
                onClick={() => setView("gallery")}
              >
                Live Gallery
              </Button>
              <Button
                size="xs"
                variant={view === "inspector" ? "default" : "outline"}
                onClick={() => setView("inspector")}
              >
                Inspector (64)
              </Button>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {filteredNames.map((name) => {
              const hasDemo = Boolean(DEMOS_BY_NAME[name]);
              const active = view === "inspector" && selectedName === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setSelectedName(name);
                    setView("inspector");
                  }}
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
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-6 md:p-8 space-y-6">
          {view === "gallery" ? (
            <>
              <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                <div>
                  <h2 className="text-2xl font-semibold">
                    Side-by-Side Live Gallery ({filteredDemos.length})
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Upstream shadcn Base UI (base-nova) vs TidyCN (.tcn-*). Click any component in
                    the sidebar to inspect all 64 components and their JSX/CSS output.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {GALLERY_CATEGORIES.map((cat) => (
                    <Button
                      key={cat}
                      size="xs"
                      variant={category === cat ? "default" : "outline"}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </Button>
                  ))}
                </div>
              </header>

              <div className="space-y-8">
                {filteredDemos.map((demo) => (
                  <section key={demo.name} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold">{demo.title}</h3>
                        <Badge variant="secondary">{demo.category}</Badge>
                      </div>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => {
                          setSelectedName(demo.name);
                          setView("inspector");
                        }}
                      >
                        Inspect JSX &amp; CSS →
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
          ) : (
            <div className="space-y-6 max-w-6xl">
              <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-semibold">{selectedMeta.title}</h2>
                    <Badge variant="outline">{selectedName}</Badge>
                    <Badge variant="secondary">{selectedRules.length} CSS rules</Badge>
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
                  <code>registry.json</code>. Inspect its mapped classes, JSX, and generated CSS
                  below.
                </div>
              )}

              {selectedRules.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">
                    Mapped Classes &amp; Bootstrap Aliases
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedRules.map((rule) => (
                      <div
                        key={rule.label}
                        className="rounded-md border bg-card px-2.5 py-1 text-xs font-mono flex items-center gap-1.5"
                      >
                        <span className="text-foreground font-medium">
                          {rule.selectors.join(", ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="xs"
                    variant={codeTab === "tidy" ? "default" : "outline"}
                    onClick={() => setCodeTab("tidy")}
                  >
                    TidyCN JSX (registry/ui/{selectedName}.tsx)
                  </Button>
                  <Button
                    size="xs"
                    variant={codeTab === "css" ? "default" : "outline"}
                    onClick={() => setCodeTab("css")}
                  >
                    Generated CSS (registry/styles/{selectedName}.css)
                  </Button>
                  <Button
                    size="xs"
                    variant={codeTab === "upstream" ? "default" : "outline"}
                    onClick={() => setCodeTab("upstream")}
                  >
                    Upstream JSX (base-nova)
                  </Button>
                </div>
                <pre className="rounded-xl border bg-muted/30 p-4 text-xs font-mono overflow-x-auto max-h-[520px]">
                  <code>
                    {codeTab === "tidy"
                      ? tidyCode
                      : codeTab === "css"
                        ? cssCode
                        : upstreamCode}
                  </code>
                </pre>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
