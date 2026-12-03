import { href } from "../hooks/use-hash-route";
import type { CategoryGroup } from "../demos";
import { PageIntro } from "./PageIntro";

interface ComponentMeta {
  title: string;
  description: string;
}

interface ComponentsIndexPageProps {
  groups: Array<CategoryGroup & { matched: string[] }>;
  components: Record<string, ComponentMeta>;
  classCountByComponent: Record<string, number>;
  totalComponents: number;
}

export function ComponentsIndexPage({
  groups,
  components,
  classCountByComponent,
  totalComponents,
}: ComponentsIndexPageProps) {
  return (
    <div className="site-container py-10 lg:py-16">
      <PageIntro
        title="Components"
        lead={
          <>
            {totalComponents} shadcn/ui Base UI components transformed into{" "}
            <code className="site-code">.tcn-*</code> classes. Open any component to inspect its
            live demo, class table, JSX diff, and generated CSS.
          </>
        }
      />

      <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => scrollToSection(slugify(g.id))}
            className="site-tab"
          >
            {g.id}
            <span className="ml-2 font-mono font-normal text-ink-quiet">{g.matched.length}</span>
          </button>
        ))}
      </nav>

      <div className="mt-12 space-y-16">
        {groups.map((group) => (
          <section key={group.id} id={slugify(group.id)} className="scroll-mt-28 space-y-6">
            <div className="space-y-1">
              <h2 className="text-heading font-semibold text-ink">{group.id}</h2>
              <p className="text-body font-normal text-ink-muted">{group.description}</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {group.matched.map((name) => {
                const meta = components[name];
                return (
                  <a
                    key={name}
                    href={href.component(name)}
                    className="site-card-link group flex flex-col gap-3"
                  >
                    <h3 className="text-heading font-semibold text-ink">{meta.title}</h3>
                    <p className="line-clamp-3 flex-1 text-body font-normal text-ink-muted">
                      {meta.description}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-mono text-body font-normal text-ink-quiet">
                        {classCountByComponent[name] ?? 0}{" "}
                        {(classCountByComponent[name] ?? 0) === 1 ? "class" : "classes"}
                      </span>
                      <span className="site-link">
                        View {name}
                        <span className="site-link-chevron">›</span>
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** In-page scroll without touching location.hash (which drives the router). */
function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
