import { useEffect, useMemo, useState } from "react";
import classesJson from "../../../classes.json";
import mappingJson from "../../../mapping.json";
import { ClassesPage } from "./components/ClassesPage";
import { type ClassDocEntry } from "./components/ClassReferenceTable";
import { ComponentPage } from "./components/ComponentPage";
import { ComponentsIndexPage } from "./components/ComponentsIndexPage";
import { DocsPage } from "./components/DocsPage";
import type { SidebarGroup } from "./components/DocsSidebar";
import { GalleryPage } from "./components/GalleryPage";
import { HomePage } from "./components/HomePage";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import {
  ALL_DEMOS,
  COMPONENT_GROUPS,
  DEMOS_BY_NAME,
  getComponentCategory,
  type CategoryGroup,
} from "./demos";
import { href, sectionOf, useHashRoute } from "./hooks/use-hash-route";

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
const CLASS_COUNT_BY_COMPONENT: Record<string, number> = Object.fromEntries(
  Object.entries(CLASS_DOCS_BY_COMPONENT).map(([k, v]) => [k, v.length])
);

/** Category groups, with any registry component missing from categories.ts appended. */
const GROUPED_COMPONENTS: Array<CategoryGroup & { matched: string[] }> = (() => {
  const known = new Set(COMPONENT_GROUPS.flatMap((g) => g.components));
  const groups = COMPONENT_GROUPS.map((g) => ({
    ...g,
    matched: g.components.filter((name) => Boolean(COMPONENTS[name])),
  })).filter((g) => g.matched.length > 0);
  const uncategorized = ALL_NAMES.filter((name) => !known.has(name));
  if (uncategorized.length > 0) {
    groups.push({
      id: "Layout & Surfaces",
      description: "Additional components",
      components: uncategorized,
      matched: uncategorized,
    });
  }
  return groups;
})();

/** Flat ordered list for prev/next on component pages. */
const ORDERED_NAMES = GROUPED_COMPONENTS.flatMap((g) => g.matched);

const COMPONENT_SIDEBAR_GROUPS: SidebarGroup[] = GROUPED_COMPONENTS.map((g) => ({
  id: g.id,
  label: g.id,
  items: g.matched.map((name) => ({
    id: name,
    label: COMPONENTS[name].title,
    to: href.component(name),
  })),
}));

function getFileText(modules: Record<string, string>, name: string, ext: string): string {
  const suffix = `/${name}.${ext}`;
  const key = Object.keys(modules).find((k) => k.endsWith(suffix));
  return key ? modules[key] : "";
}

const DARK_STORAGE_KEY = "tidycn:dark";

function readInitialDark(): boolean {
  try {
    const stored = localStorage.getItem(DARK_STORAGE_KEY);
    if (stored !== null) return stored === "1";
  } catch {
    /* ignore */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export function App() {
  const [route, navigate] = useHashRoute();
  const [dark, setDark] = useState(readInitialDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(DARK_STORAGE_KEY, dark ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const page = useMemo(() => {
    switch (route.page) {
      case "home":
        return (
          <HomePage
            totalComponents={ALL_NAMES.length}
            totalLiveDemos={ALL_DEMOS.length}
            totalClasses={ALL_CLASS_DOCS.length}
            totalAliases={TOTAL_ALIASES}
          />
        );

      case "docs":
        return (
          <DocsPage
            slug={route.slug}
            totalComponents={ALL_NAMES.length}
            totalClasses={ALL_CLASS_DOCS.length}
            totalAliases={TOTAL_ALIASES}
          />
        );

      case "components":
        return (
          <ComponentsIndexPage
            groups={GROUPED_COMPONENTS}
            components={COMPONENTS}
            classCountByComponent={CLASS_COUNT_BY_COMPONENT}
            totalComponents={ALL_NAMES.length}
          />
        );

      case "component": {
        const name = COMPONENTS[route.name] ? route.name : "button";
        const meta = COMPONENTS[name];
        const idx = ORDERED_NAMES.indexOf(name);
        const prevName = ORDERED_NAMES[idx - 1];
        const nextName = ORDERED_NAMES[idx + 1];
        return (
          <ComponentPage
            key={name}
            name={name}
            title={meta.title}
            description={meta.description}
            category={getComponentCategory(name)}
            demo={DEMOS_BY_NAME[name]}
            classDocs={CLASS_DOCS_BY_COMPONENT[name] ?? []}
            tidyCode={getFileText(tidyTsxModules, name, "tsx")}
            cssCode={getFileText(tidyCssModules, name, "css")}
            upstreamCode={getFileText(upstreamTsxModules, name, "tsx")}
            sidebarGroups={COMPONENT_SIDEBAR_GROUPS}
            prev={prevName ? { name: prevName, title: COMPONENTS[prevName].title } : undefined}
            next={nextName ? { name: nextName, title: COMPONENTS[nextName].title } : undefined}
          />
        );
      }

      case "gallery":
        return <GalleryPage demos={ALL_DEMOS} classCountByComponent={CLASS_COUNT_BY_COMPONENT} />;

      case "classes":
        return (
          <ClassesPage
            entries={ALL_CLASS_DOCS}
            totalAliases={TOTAL_ALIASES}
            onJumpToComponent={(name) => navigate({ page: "component", name })}
          />
        );
    }
  }, [route, navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink-body">
      <SiteHeader active={sectionOf(route)} dark={dark} onToggleDark={() => setDark((d) => !d)} />
      <main className="flex-1">{page}</main>
      <SiteFooter />
    </div>
  );
}
