import { SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { href } from "../hooks/use-hash-route";
import { COMPONENT_GROUPS, type ComponentCategory, type ComponentDemo } from "../demos";
import { ComparisonPanels } from "./ComparisonPanels";
import { PageIntro } from "./PageIntro";

interface GalleryPageProps {
  demos: ComponentDemo[];
  classCountByComponent: Record<string, number>;
}

export function GalleryPage({ demos, classCountByComponent }: GalleryPageProps) {
  const [category, setCategory] = useState<"All" | ComponentCategory>("All");
  const [query, setQuery] = useState("");

  const countByCategory = useMemo(() => {
    const m: Partial<Record<ComponentCategory, number>> = {};
    for (const d of demos) m[d.category] = (m[d.category] ?? 0) + 1;
    return m;
  }, [demos]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return demos.filter((demo) => {
      if (category !== "All" && demo.category !== category) return false;
      if (!q) return true;
      return (
        demo.name.toLowerCase().includes(q) ||
        demo.title.toLowerCase().includes(q) ||
        demo.category.toLowerCase().includes(q)
      );
    });
  }, [demos, category, query]);

  return (
    <div>
      <div className="site-container pt-10 lg:pt-16">
        <PageIntro
          title="Live gallery"
          lead="Each demo shows the upstream shadcn/ui Base UI component next to the Tidycn version. Both use the same tokens and props."
        />
      </div>

      {/* Sticky filter toolbar */}
      <div className="sticky top-16 z-30 mt-8 bg-surface/95 backdrop-blur md:top-20">
        <div className="site-container flex flex-wrap items-center gap-3 py-3">
          <label className="relative block w-full sm:w-64">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-quiet" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${demos.length} demos…`}
              className="h-10 w-full rounded-[4px] bg-surface-alt pl-9 pr-3 text-body text-ink placeholder:text-ink-quiet focus:outline-2 focus:outline-brand"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("All")}
              className={`site-tab ${category === "All" ? "site-tab-active" : ""}`}
            >
              All
              <span className="ml-2 font-mono font-normal opacity-70">{demos.length}</span>
            </button>
            {COMPONENT_GROUPS.filter((g) => countByCategory[g.id]).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setCategory(g.id)}
                className={`site-tab ${category === g.id ? "site-tab-active" : ""}`}
              >
                {g.id}
                <span className="ml-2 font-mono font-normal opacity-70">
                  {countByCategory[g.id]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="site-container space-y-14 py-12">
        {filtered.length === 0 && (
          <p className="text-body text-ink-muted">No demos match “{query}”.</p>
        )}
        {filtered.map((demo) => (
          <section key={demo.name} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-heading font-semibold text-ink">{demo.title}</h2>
                <p className="text-body font-normal text-ink-muted">{demo.category}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-body font-normal text-ink-quiet">
                  {classCountByComponent[demo.name] ?? 0}{" "}
                  {(classCountByComponent[demo.name] ?? 0) === 1 ? "class" : "classes"}
                </span>
                <a href={href.component(demo.name)} className="site-link">
                  Inspect {demo.name}
                  <span className="site-link-chevron">›</span>
                </a>
              </div>
            </div>
            <ComparisonPanels
              upstream={demo.renderUpstream()}
              tidy={
                <>
                  {demo.renderTidy()}
                  {demo.tidyExtras?.()}
                </>
              }
            />
          </section>
        ))}
      </div>
    </div>
  );
}
