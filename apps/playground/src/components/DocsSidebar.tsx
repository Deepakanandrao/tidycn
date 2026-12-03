import { ChevronDownIcon, SearchIcon } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

export interface SidebarItem {
  id: string;
  label: string;
  to: string;
}

export interface SidebarGroup {
  id: string;
  label: string;
  items: SidebarItem[];
}

interface DocsSidebarProps {
  groups: SidebarGroup[];
  activeId: string | null;
  searchPlaceholder?: string;
  /** Rendered above the groups (e.g. a "Docs" quick-link block). */
  top?: ReactNode;
}

export function DocsSidebar({ groups, activeId, searchPlaceholder = "Filter…", top }: DocsSidebarProps) {
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const totalItems = groups.reduce((n, g) => n + g.items.length, 0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.label.toLowerCase().includes(q) ||
            it.id.toLowerCase().includes(q) ||
            g.label.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query]);

  return (
    <aside className="bg-surface-alt lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] lg:w-sidebar lg:shrink-0 lg:overflow-y-auto">
      <div className="space-y-6 px-4 py-6 lg:px-5">
        <div className="flex items-center gap-2">
          <label className="relative block flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-quiet" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value) setMobileOpen(true);
              }}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-[4px] bg-surface pl-9 pr-3 text-body text-ink placeholder:text-ink-quiet focus:outline-2 focus:outline-brand"
            />
          </label>
          <button
            type="button"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-10 items-center gap-1.5 rounded-[4px] bg-surface px-3 text-body font-semibold text-ink lg:hidden"
          >
            {totalItems}
            <ChevronDownIcon
              className={`size-4 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
            />
            </button>
            </div>

            <div className={`space-y-6 ${mobileOpen ? "" : "hidden lg:block"}`}>
            {top}

            {visible.length === 0 && (
            <p className="text-body text-ink-muted">No matches for “{query}”.</p>
            )}

            {visible.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <div className="flex items-center justify-between px-3">
                <span className="text-body font-semibold text-ink">{group.label}</span>
                <span className="font-mono text-body text-ink-quiet">{group.items.length}</span>
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = item.id === activeId;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.to}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={`block truncate rounded-[4px] px-3 py-1.5 text-body transition-colors ${
                          active
                            ? "bg-brand-soft font-semibold text-brand-strong"
                            : "font-normal text-ink-body hover:bg-surface-raised hover:text-ink"
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
            ))}
            </div>
      </div>
      </aside>
      );
      }
