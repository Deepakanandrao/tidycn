import { useState } from "react";
import { href } from "../hooks/use-hash-route";
import type { ComponentCategory, ComponentDemo } from "../demos";
import { ClassReferenceTable, type ClassDocEntry } from "./ClassReferenceTable";
import { ComparisonPanels } from "./ComparisonPanels";
import { CssComparisonView } from "./CssComparisonView";
import { DocsSidebar, type SidebarGroup } from "./DocsSidebar";
import { InstallCommand } from "./InstallCommand";
import { SideBySideDiff } from "./SideBySideDiff";

interface ComponentPageProps {
  name: string;
  title: string;
  description: string;
  category: ComponentCategory;
  demo: ComponentDemo | undefined;
  classDocs: ClassDocEntry[];
  tidyCode: string;
  cssCode: string;
  upstreamCode: string;
  sidebarGroups: SidebarGroup[];
  prev?: { name: string; title: string };
  next?: { name: string; title: string };
}

export function ComponentPage({
  name,
  title,
  description,
  category,
  demo,
  classDocs,
  tidyCode,
  cssCode,
  upstreamCode,
  sidebarGroups,
  prev,
  next,
}: ComponentPageProps) {
  const [highlightedClass, setHighlightedClass] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<"diff" | "css">("diff");
  const installCmd = `npx shadcn@latest add Deepakanandrao/tidycn/${name}`;

  return (
    <div className="flex flex-col lg:flex-row">
      <DocsSidebar
        groups={sidebarGroups}
        activeId={name}
        searchPlaceholder="Filter components…"
        top={
          <a href={href.components()} className="site-link">
            ‹ All components
          </a>
        }
      />

      <div className="min-w-0 flex-1">
        <div className="px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
          {/* Intro */}
          <header className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-body text-ink-muted">
              <a href={href.components()} className="font-semibold text-ink hover:text-brand">
                Components
              </a>
              <span aria-hidden="true">›</span>
              <span>{category}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <h1 className="text-title font-bold text-ink">{title}</h1>
              <code className="site-code">{name}</code>
            </div>
            <p className="max-w-[65ch] text-body font-normal text-ink-body">{description}</p>
            <InstallCommand command={installCmd} className="max-w-2xl" />
          </header>

          {/* Live demo */}
          <section className="space-y-4 pt-12">
            <h2 className="text-heading font-semibold text-ink">Upstream vs Tidycn</h2>
            {demo ? (
              <ComparisonPanels
              upstream={demo.renderUpstream()}
              tidy={
                <>
                  {demo.renderTidy()}
                  {demo.tidyExtras?.()}
                </>
              }
            />
            ) : (
              <div className="rounded-lg bg-surface-alt p-6 text-body text-ink-muted">
                This component is transformed, typechecked, and validated in{" "}
                <code className="site-code">registry.json</code>, with no interactive demo yet.
                Inspect its class reference, JSX diff, and generated CSS below.
              </div>
            )}
          </section>

          {/* Class reference */}
          <section className="space-y-4 pt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-heading font-semibold text-ink">
                  Classes &amp; Bootstrap aliases{" "}
                  <span className="font-mono font-normal text-ink-quiet">({classDocs.length})</span>
                </h2>
                <p className="text-body font-normal text-ink-muted">
                  Click a row to highlight that class in the JSX diff and CSS below.
                </p>
              </div>
              {highlightedClass && (
                <button
                  type="button"
                  onClick={() => setHighlightedClass(null)}
                  className="site-tab site-tab-active font-mono"
                >
                  Clear .{highlightedClass} ×
                </button>
              )}
            </div>
            <ClassReferenceTable
              entries={classDocs}
              selectedClass={highlightedClass}
              onSelectClass={setHighlightedClass}
            />
          </section>

          {/* Code */}
          <section className="space-y-4 pt-14">
            <h2 className="text-heading font-semibold text-ink">What changed</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCodeTab("diff")}
                className={`site-tab ${codeTab === "diff" ? "site-tab-active" : ""}`}
              >
                JSX diff
              </button>
              <button
                type="button"
                onClick={() => setCodeTab("css")}
                className={`site-tab ${codeTab === "css" ? "site-tab-active" : ""}`}
              >
                Generated CSS
              </button>
            </div>
            {codeTab === "diff" ? (
              <SideBySideDiff
                componentName={name}
                upstreamCode={upstreamCode}
                tidyCode={tidyCode}
                highlightedClass={highlightedClass}
              />
            ) : (
              <CssComparisonView
                componentName={name}
                cssCode={cssCode}
                entries={classDocs}
                highlightedClass={highlightedClass}
              />
            )}
          </section>

          {/* Prev / next */}
          <nav
            aria-label="Component pagination"
            className="mt-16 grid gap-4 sm:grid-cols-2"
          >
            {prev ? (
              <a href={href.component(prev.name)} className="site-card-link group space-y-1">
                <span className="text-body font-normal text-ink-muted">‹ Previous</span>
                <span className="block text-body font-semibold text-ink group-hover:text-brand">
                  {prev.title}
                </span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a
                href={href.component(next.name)}
                className="site-card-link group space-y-1 text-right sm:col-start-2"
              >
                <span className="text-body font-normal text-ink-muted">Next ›</span>
                <span className="block text-body font-semibold text-ink group-hover:text-brand">
                  {next.title}
                </span>
              </a>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
