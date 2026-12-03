import { SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { ClassReferenceTable, type ClassDocEntry, type ClassKind } from "./ClassReferenceTable";
import { PageIntro } from "./PageIntro";

interface ClassesPageProps {
  entries: ClassDocEntry[];
  totalAliases: number;
  onJumpToComponent: (component: string) => void;
}

const KIND_FILTERS: Array<"all" | ClassKind> = ["all", "base", "variant", "slot", "modifier"];

export function ClassesPage({ entries, totalAliases, onJumpToComponent }: ClassesPageProps) {
  const [kind, setKind] = useState<"all" | ClassKind>("all");
  const [query, setQuery] = useState("");

  const countByKind = useMemo(() => {
    const m: Record<string, number> = { all: entries.length };
    for (const e of entries) m[e.kind] = (m[e.kind] ?? 0) + 1;
    return m;
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (kind !== "all" && entry.kind !== kind) return false;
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
  }, [entries, kind, query]);

  return (
    <div>
      <div className="site-container pt-10 lg:pt-16">
        <PageIntro
          title="Class reference"
          lead={
            <>
              Search all {entries.length} <code className="site-code">.tcn-*</code> classes and{" "}
              {totalAliases} Bootstrap and shadcn aliases. Also exported to{" "}
              <code className="site-code">CLASSES.md</code> and{" "}
              <code className="site-code">classes.json</code>.
            </>
          }
        />
      </div>

      <div className="sticky top-16 z-30 mt-8 bg-surface/95 backdrop-blur md:top-20">
        <div className="site-container flex flex-wrap items-center gap-3 py-3">
          <label className="relative block w-full sm:w-72">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-quiet" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search classes, aliases, components…"
              className="h-10 w-full rounded-[4px] bg-surface-alt pl-9 pr-3 text-body text-ink placeholder:text-ink-quiet focus:outline-2 focus:outline-brand"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {KIND_FILTERS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`site-tab capitalize ${kind === k ? "site-tab-active" : ""}`}
              >
                {k === "all" ? "All kinds" : k}
                <span className="ml-2 font-mono font-normal opacity-70">{countByKind[k] ?? 0}</span>
              </button>
            ))}
          </div>
          <span className="ml-auto font-mono text-body font-normal text-ink-muted">
            {filtered.length} / {entries.length}
          </span>
        </div>
      </div>

      <div className="site-container py-12">
        <ClassReferenceTable
          entries={filtered}
          showComponentColumn
          onJumpToComponent={onJumpToComponent}
        />
      </div>
    </div>
  );
}
