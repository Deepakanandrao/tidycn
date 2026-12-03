import type { ReactNode } from "react";
import { href } from "../hooks/use-hash-route";
import { DocsSidebar, type SidebarGroup } from "./DocsSidebar";
import { InstallCommand } from "./InstallCommand";
import { PageIntro } from "./PageIntro";

interface DocsPageProps {
  slug: string;
  totalComponents: number;
  totalClasses: number;
  totalAliases: number;
}

interface DocEntry {
  slug: string;
  title: string;
  lead: string;
  render: (ctx: DocsPageProps) => ReactNode;
}

const DOCS: DocEntry[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    lead: "Install any TidyCN component directly from GitHub with the standard shadcn CLI.",
    render: ({ totalComponents }) => (
      <>
        <h2>Prerequisites</h2>
        <ul>
          <li>A project using Tailwind CSS v4 and React 19.</li>
          <li>
            A <code>components.json</code> created by <code>npx shadcn@latest init</code> using the
            Base UI style.
          </li>
        </ul>

        <h2>Install a component</h2>
        <p>
          All {totalComponents} components are published as individual registry items. Install only
          the ones you need:
        </p>
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/button" />
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/card" />
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/dialog" />
        <p>
          Each item writes the component into your <code>components/ui</code> directory and adds
          only its own <code>.tcn-*</code> rules to your Tailwind v4 stylesheet.
        </p>

        <h2>Install every style at once</h2>
        <p>
          If you want all generated component styles in one bundle, install{" "}
          <code>tidycn-styles</code>:
        </p>
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/tidycn-styles" />

        <h2>Usage</h2>
        <p>Component imports and props match upstream shadcn/ui Base UI:</p>
        <pre>
          <code>{`import { Button } from "@/components/ui/button";

export function Save() {
  return <Button variant="destructive" size="sm">Delete</Button>;
}`}</code>
        </pre>
        <p>
          The rendered element uses <code>class=&quot;tcn-btn tcn-btn-destructive tcn-btn-sm&quot;</code>{" "}
          instead of dozens of utility classes. Open{" "}
          <a href={href.component("button")}>the button page</a> to inspect the full JSX diff.
        </p>
      </>
    ),
  },
  {
    slug: "why-tidycn",
    title: "Why TidyCN exists",
    lead: "Keep plain TypeScript components in your repository while moving long utility strings into component CSS.",
    render: () => (
      <>
        <p>
          In upstream shadcn/ui, individual elements often carry 30 to 60 Tailwind classes inline.
          That makes the generated files hard to scan and review in diffs. Packaging the components
          in a compiled npm library hides those strings, but then you lose the ability to edit the
          source files in your own codebase.
        </p>
        <p>
          TidyCN keeps the copy-and-own workflow. You install plain TypeScript files with the
          standard <code>shadcn</code> CLI, and the styling moves into per-component{" "}
          <code>@layer components</code> rules with short <code>.tcn-*</code> names and Bootstrap
          aliases. Because those rules stay in <code>@layer components</code>, standard Tailwind
          utilities passed via <code>className</code> still override them without{" "}
          <code>!important</code>.
        </p>

        <h2>What stays identical to upstream</h2>
        <ul>
          <li>Base UI primitives and component structure.</li>
          <li>
            Exported <code>*Variants</code> helpers (such as <code>buttonVariants</code>) and their
            variant and size keys.
          </li>
          <li>
            <code>data-slot</code> and accessibility attributes.
          </li>
          <li>TypeScript prop types.</li>
        </ul>

        <h2>What changes</h2>
        <ul>
          <li>
            Utility strings inside <code>cva()</code> and on JSX elements become one or two{" "}
            <code>.tcn-*</code> classes.
          </li>
          <li>
            The original utilities move verbatim into a per-component CSS file inside{" "}
            <code>@layer components</code>.
          </li>
          <li>
            Tailwind v4 marker tokens that must remain in markup (<code>group/*</code>,{" "}
            <code>peer/*</code>, <code>@container/*</code>) stay in JSX.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: "class-naming",
    title: "Class naming, aliases, and overrides",
    lead: "Generated classes use the tcn- prefix, and both Bootstrap and shadcn names are defined where they differ.",
    render: ({ totalClasses, totalAliases }) => (
      <>
        <h2>Naming</h2>
        <p>
          All generated classes start with <code>tcn-</code> to avoid colliding with third-party
          stylesheets. When Bootstrap and shadcn use different names, TidyCN emits the
          shadcn-aligned class in JSX and defines both selectors in CSS:
        </p>
        <ul>
          <li>
            <code>variant=&quot;destructive&quot;</code> maps to{" "}
            <code>.tcn-btn-destructive, .tcn-btn-danger</code>
          </li>
          <li>
            <code>CardContent</code> maps to <code>.tcn-card-body, .tcn-card-content</code>
          </li>
          <li>
            <code>Input</code> maps to <code>.tcn-form-control, .tcn-input</code>
          </li>
          <li>
            <code>DialogContent</code> maps to <code>.tcn-modal-content, .tcn-dialog-content</code>
          </li>
        </ul>
        <p>
          You can search all {totalClasses} classes and {totalAliases} aliases on the{" "}
          <a href={href.classes()}>Classes page</a>, or read the generated <code>CLASSES.md</code>{" "}
          and <code>classes.json</code> files in the repository.
        </p>

        <h2>Class kinds</h2>
        <ul>
          <li>
            <code>base</code> is the component root, such as <code>.tcn-btn</code>.
          </li>
          <li>
            <code>variant</code> is a <code>cva()</code> variant or size value, such as{" "}
            <code>.tcn-btn-outline</code> or <code>.tcn-btn-sm</code>.
          </li>
          <li>
            <code>slot</code> is a <code>data-slot</code> sub-element, such as{" "}
            <code>.tcn-card-header</code>.
          </li>
          <li>
            <code>modifier</code> handles orientation or state rules, such as{" "}
            <code>.tcn-carousel-item-horizontal</code>.
          </li>
        </ul>

        <h2>Overriding styles</h2>
        <p>
          All <code>.tcn-*</code> rules live in <code>@layer components</code>, so Tailwind
          utilities in <code>@layer utilities</code> always win without <code>!important</code>.
          Override variants through React props (<code>variant</code>, <code>size</code>) or pass
          Tailwind utilities in <code>className</code>:
        </p>
        <pre>
          <code>{`<Button className="bg-blue-600 text-white hover:bg-blue-700">Save</Button>`}</code>
        </pre>
        <p>
          Do not stack multiple custom variant classes in <code>className</code> (for example,{" "}
          <code>className=&quot;tcn-btn-outline tcn-btn-danger&quot;</code>).{" "}
          <code>tailwind-merge</code> and <code>cn</code> do not deduplicate custom{" "}
          <code>.tcn-*</code> classes.
        </p>
      </>
    ),
  },
  {
    slug: "how-sync-works",
    title: "How the upstream sync works",
    lead: "A daily GitHub Actions workflow pulls changes from shadcn-ui/ui and transforms all components with ts-morph.",
    render: ({ totalComponents }) => (
      <>
        <p>
          The <code>sync-upstream.yml</code> workflow runs once a day to keep all {totalComponents}{" "}
          Base UI components in sync with <code>shadcn-ui/ui</code>:
        </p>
        <ol>
          <li>
            Compares the latest <code>shadcn-ui/ui</code> <code>main</code> commit against{" "}
            <code>.upstream-sha</code> and exits early if nothing changed.
          </li>
          <li>
            Runs <code>ts-morph</code> with <code>mapping.json</code> to extract{" "}
            <code>cva()</code> and <code>data-slot</code> utilities while keeping Tailwind v4
            marker tokens (<code>group/*</code>, <code>peer/*</code>, <code>@container/*</code>) in
            JSX.
          </li>
          <li>
            Tracks SHA-256 hashes of every upstream utility string so styling updates refresh the
            generated CSS without renaming existing <code>.tcn-*</code> classes.
          </li>
          <li>
            Regenerates <code>registry.json</code>, <code>CLASSES.md</code>, and{" "}
            <code>classes.json</code>, runs <code>tsc --noEmit</code>, builds all CSS with Vite and
            Tailwind CSS v4, validates the registry with <code>shadcn registry validate</code>, and
            opens a pull request with the diff.
          </li>
        </ol>

        <h2>Workspace commands</h2>
        <pre>
          <code>{`pnpm run bootstrap:extract   # Extract Bootstrap 5 component/state classes
pnpm run sync                # Fetch upstream Base UI components and run AST transforms
pnpm run typecheck           # Typecheck transformer and playground
pnpm run playground:dev      # Start this site locally
pnpm run playground:build    # Build the site and verify Tailwind v4 compilation
pnpm run registry:validate   # Validate root registry.json against shadcn schema`}</code>
        </pre>
      </>
    ),
  },
];

export const DOCS_BY_SLUG: Record<string, DocEntry> = Object.fromEntries(
  DOCS.map((d) => [d.slug, d])
);

export const DOCS_SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: "documentation",
    label: "Documentation",
    items: DOCS.map((d) => ({ id: d.slug, label: d.title, to: href.docs(d.slug) })),
  },
];

export function DocsPage(props: DocsPageProps) {
  const doc = DOCS_BY_SLUG[props.slug] ?? DOCS[0];
  const index = DOCS.findIndex((d) => d.slug === doc.slug);
  const prev = DOCS[index - 1];
  const next = DOCS[index + 1];

  return (
    <div className="flex flex-col lg:flex-row">
      <DocsSidebar
        groups={DOCS_SIDEBAR_GROUPS}
        activeId={doc.slug}
        searchPlaceholder="Filter docs…"
      />
      <div className="min-w-0 flex-1">
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-12 lg:py-16">
          <PageIntro title={doc.title} lead={doc.lead} />
          <div className="site-prose mt-10">{doc.render(props)}</div>

          <nav
            aria-label="Docs pagination"
            className="mt-16 grid gap-4 sm:grid-cols-2"
          >
            {prev ? (
              <a href={href.docs(prev.slug)} className="site-card-link group space-y-1">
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
                href={href.docs(next.slug)}
                className="site-card-link group space-y-1 text-right sm:col-start-2"
              >
                <span className="text-body font-normal text-ink-muted">Next ›</span>
                <span className="block text-body font-semibold text-ink group-hover:text-brand">
                  {next.title}
                </span>
              </a>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
