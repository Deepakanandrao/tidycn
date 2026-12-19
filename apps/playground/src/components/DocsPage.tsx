import type { ReactNode } from "react";
import compareReport from "../../../../compare-report.json";
import packageJson from "../../../../package.json";
import {
  BUTTON_SAMPLE_JSX,
  TIDYCN_BUTTON_CLASSES,
  UPSTREAM_BUTTON_CLASSES,
} from "../data/button-sample";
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

const RELEASE_TAG = `v${packageJson.version}`;

// Numbers from the last recorded run of scripts/compare-styles.mjs.
const COMPARE_TOTALS = compareReport.totals;
const COMPARE_DATE = new Date(compareReport.generatedAt).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const KNOWN_DIFFERENCES = Object.entries(compareReport.components).flatMap(([component, result]) =>
  [...new Set(result.knownDifferences.map((difference) => difference.reason))].map((reason) => ({
    component,
    reason,
  }))
);

const DOCS: DocEntry[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    lead: "Install any Tidycn component directly from GitHub with the standard shadcn CLI.",
    render: ({ totalComponents }) => (
      <>
        <h2>Requirements</h2>
        <ul>
          <li>
            A shadcn/ui project on Base UI. The Radix UI version of shadcn/ui is not supported.
          </li>
          <li>
            The Nova, Rhea or Vega preset. Tidycn is generated from shadcn&apos;s{" "}
            <code>base-nova</code>, <code>base-rhea</code> and <code>base-vega</code> styles and
            publishes all three. In a project set up with another preset the components will not
            match the ones you already have.
          </li>
          <li>Tailwind CSS v4 and React 19.</li>
        </ul>
        <p>One of these commands creates a new Vite project that meets all three:</p>
        <InstallCommand command="npx shadcn@latest init -t vite -b base -p nova" />
        <InstallCommand command="npx shadcn@latest init -t vite -b base -p rhea" />
        <InstallCommand command="npx shadcn@latest init -t vite -b base -p vega" />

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
          only its own <code>.tcn-*</code> rules to your Tailwind v4 stylesheet. A component that
          needs another one installs it too: <code>dialog</code> brings Tidycn&apos;s{" "}
          <code>button</code>.
        </p>
        <p>
          <code>shadcn init</code> already creates <code>button.tsx</code>. When a file exists, the
          CLI asks before it replaces it. Add <code>--overwrite</code> to skip the question:
        </p>
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/button --overwrite" />

        <h2>Install the Rhea or the Vega style</h2>
        <p>
          The commands above install the Nova style. For a project on the Rhea or the Vega preset,
          put <code>rhea/</code> or <code>vega/</code> in front of the name:
        </p>
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/rhea/button" />
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/vega/button" />
        <p>
          All three styles install the same files with the same <code>.tcn-*</code> class names and
          the same props. Only the CSS rules behind the class names differ, so use one style in a
          project. A component brings the components it needs in its own style:{" "}
          <code>rhea/dialog</code> brings <code>rhea/button</code>, and <code>vega/dialog</code>{" "}
          brings <code>vega/button</code>. This site shows the Nova style.
        </p>

        <h2>Install a specific release</h2>
        <p>
          The commands above install the latest release. To stay on one release, add its tag. The
          component&apos;s dependencies then come from the same release.
        </p>
        <InstallCommand command={`npx shadcn@latest add Deepakanandrao/tidycn/button#${RELEASE_TAG}`} />

        <h2>Install every style at once</h2>
        <p>
          <code>tidycn-styles</code> adds the rules of all {totalComponents} components to your
          stylesheet in one step. It installs CSS only, so you still add the components you use.
        </p>
        <InstallCommand command="npx shadcn@latest add Deepakanandrao/tidycn/tidycn-styles" />
        <p>
          For the Rhea style the item is <code>rhea/tidycn-styles</code>, and for the Vega style{" "}
          <code>vega/tidycn-styles</code>.
        </p>
        <p>
          Tailwind keeps every one of these rules in your build, used or not. Read{" "}
          <a href={href.docs("trade-offs")}>the size numbers</a> before you install it.
        </p>

        <h2>Usage</h2>
        <p>Component imports and props match upstream shadcn/ui Base UI:</p>
        <pre>
          <code>{`import { Button } from "@/components/ui/button";

export function Save() {
  return ${BUTTON_SAMPLE_JSX}Delete</Button>;
}`}</code>
        </pre>
        <p>
          The rendered element has <code>class=&quot;{TIDYCN_BUTTON_CLASSES.join(" ")}&quot;</code>,
          where upstream renders {UPSTREAM_BUTTON_CLASSES.length} utility classes.{" "}
          <code>group/button</code> is a Tailwind marker class and has to stay in the markup. Open{" "}
          <a href={href.component("button")}>the button page</a> to inspect the full JSX diff.
        </p>
      </>
    ),
  },
  {
    slug: "why-tidycn",
    title: "Why Tidycn exists",
    lead: "Keep plain TypeScript components in your repository while moving long utility strings into component CSS.",
    render: () => (
      <>
        <p>
          In upstream shadcn/ui a button, toggle, badge or input renders with more than 30 Tailwind
          classes, and some buttons with 43. The class strings make the component files hard to
          scan and to review in a diff. Packaging the components in a compiled npm library hides
          the strings, but then you can no longer edit the source in your own codebase.
        </p>
        <p>
          Tidycn keeps the copy-and-own workflow. You install plain TypeScript files with the
          standard <code>shadcn</code> CLI, and the styling moves into per-component{" "}
          <code>@layer components</code> rules with short <code>.tcn-*</code> names and Bootstrap
          aliases. Because those rules stay in <code>@layer components</code>, standard Tailwind
          utilities passed via <code>className</code> still override them without{" "}
          <code>!important</code>.
        </p>

        <h2>What stays identical to upstream</h2>
        <ul>
          <li>
            The component code. The files differ only in their class strings and import paths.
          </li>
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
            Each utility string inside <code>cva()</code> or on a JSX element becomes one{" "}
            <code>.tcn-*</code> class. A button ends up with three: base, variant and size.
          </li>
          <li>
            The original utilities move into a per-component CSS file inside{" "}
            <code>@layer components</code>. Four rules are split in a way upstream is not; see{" "}
            <a href={href.docs("trade-offs")}>Trade-offs and limits</a>.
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
          stylesheets. When Bootstrap and shadcn use different names, Tidycn emits the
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
            <code>.tcn-card-header</code>. A slot class can also hold the styles one component
            adds to another one it renders, such as <code>.tcn-command-input-group</code> on the
            input group inside <code>CommandInput</code>.
          </li>
          <li>
            <code>modifier</code> handles orientation or state rules, such as{" "}
            <code>.tcn-carousel-item-horizontal</code>.
          </li>
        </ul>

        <h2>Marker classes</h2>
        <p>
          Two classes have no styles: <code>tcn-size-set</code> and <code>tcn-w-set</code>.
          shadcn/ui sizes icons with selectors such as{" "}
          <code>svg:not([class*=&apos;size-&apos;])</code>, which leave an icon alone when its
          class attribute contains a size utility. Spinner&apos;s <code>size-4</code> now sits
          inside <code>.tcn-spinner</code>, so the spinner carries <code>tcn-size-set</code> to
          keep those selectors from resizing it. <code>tcn-w-set</code> does the same for the
          width of the select trigger.
        </p>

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
    slug: "trade-offs",
    title: "Trade-offs and limits",
    lead: "What moving utilities into component classes costs, what Tidycn does not cover, and how its output is checked against upstream.",
    render: ({ totalComponents }) => (
      <>
        <h2>Unused variants stay in your CSS</h2>
        <p>
          Tailwind only emits the utilities it finds in your markup. A <code>.tcn-*</code> rule is
          ordinary CSS, so every variant and size of an installed component is in your stylesheet
          whether you use it or not.
        </p>
        <p>
          For single components the cost is small. With button, card, dialog and input installed, a
          test project&apos;s CSS went from 32.5 kB to 36.6 kB (6.7 kB to 6.4 kB gzipped).
        </p>
        <p>
          The <code>tidycn-styles</code> bundle is different. It holds the rules of all{" "}
          {totalComponents} components, and in a new project it took the built CSS from 22 kB to
          321 kB (5 kB to 34 kB gzipped). Install it only if you plan to use most of the
          components.
        </p>

        <h2>cn() does not merge .tcn-* classes</h2>
        <p>
          Upstream components rely on <code>cn()</code> to drop a class when a later one replaces
          it. <code>cn()</code> cannot see what a <code>.tcn-*</code> class contains, which has two
          effects.
        </p>
        <p>
          A second variant class passed by hand stays on the element next to the first one, and the
          result depends on the order of the rules in the stylesheet. Choose variants and sizes
          with the props:
        </p>
        <pre>
          <code>{`<Button variant="outline" size="sm" />

// tcn-btn-primary is still on the element
<Button className="tcn-btn-outline" />`}</code>
        </pre>
        <p>
          A utility in <code>className</code> replaces the component&apos;s value for that property
          in every state. With upstream, <code>className=&quot;bg-blue-600&quot;</code> on an
          outline button changes the resting background in light mode. The button still gets its
          hover background, and in dark mode it keeps its own dark background. With Tidycn the
          button is blue in both modes and stays blue on hover, because utilities always win over{" "}
          <code>@layer components</code>. Pass the state utilities you want as well:
        </p>
        <pre>
          <code>{`<Button variant="outline" className="bg-blue-600 text-white hover:bg-blue-700">
  Save
</Button>`}</code>
        </pre>

        <h2>Four rules are not a plain copy</h2>
        <p>
          Almost every rule is the upstream utility list under a new name. Four are split in two.
        </p>
        <p>
          <code>text-sm</code> on <code>.tcn-btn</code> and on <code>.tcn-toggle</code> sits in its
          own rule that is skipped for the small sizes. Upstream drops <code>text-sm</code> there,
          and its line height would otherwise stay.
        </p>
        <pre>
          <code>{`.tcn-btn:where(:not(.tcn-btn-xs, .tcn-btn-sm)) {
  @apply text-sm;
}`}</code>
        </pre>
        <p>
          Field sets the width of its children with <code>*:w-full</code>. Upstream that utility
          beats a child&apos;s own width because Tailwind writes it later in the stylesheet. For
          the vertical and responsive orientations Tidycn writes it as a separate rule whose
          selector outweighs a single class:
        </p>
        <pre>
          <code>{`.tcn-field-orientation-vertical > :not(_) {
  @apply w-full;
}`}</code>
        </pre>

        <h2>How the output is checked</h2>
        <p>
          Each of the {totalComponents} components has a demo that is rendered twice, once with
          the upstream component and once with the Tidycn one. A script opens both in Chrome and
          compares the computed styles of every element in light and dark mode: at rest, with
          hover, focus and active forced, invalid, disabled, and with menus and dialogs open.
        </p>
        <p>
          In the run of {COMPARE_DATE}, {COMPARE_TOTALS.identical} of {COMPARE_TOTALS.compared}{" "}
          demos matched upstream across {COMPARE_TOTALS.elements.toLocaleString("en-US")} elements
          and {COMPARE_TOTALS.statesChecked.toLocaleString("en-US")} state snapshots
          {KNOWN_DIFFERENCES.length > 0 ? ", apart from the known differences below" : ""}.
        </p>
        {KNOWN_DIFFERENCES.length > 0 && (
          <ul>
            {KNOWN_DIFFERENCES.map((difference) => (
              <li key={`${difference.component}:${difference.reason}`}>
                <code>{difference.component}</code>: {difference.reason}
              </li>
            ))}
          </ul>
        )}
        {COMPARE_TOTALS.classesRendered === COMPARE_TOTALS.classes ? (
          <p>
            Between them the demos put each of the {COMPARE_TOTALS.classes} classes on an element
            at least once.
          </p>
        ) : (
          <p>
            The demos put {COMPARE_TOTALS.classesRendered} of {COMPARE_TOTALS.classes} classes on
            an element. A class that no demo renders has not been compared. The file{" "}
            <code>compare-report.json</code> in the repository lists them.
          </p>
        )}

        <h2>Scope</h2>
        <ul>
          <li>Base UI only. There is no Radix UI version.</li>
          <li>The Nova, Rhea and Vega presets only. Other shadcn presets are not generated.</li>
          <li>
            Upstream changes arrive through a reviewed pull request and a release, so Tidycn is
            behind shadcn/ui between an upstream change and the next release.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: "how-sync-works",
    title: "How the upstream sync works",
    lead: "A daily GitHub Actions workflow pulls changes from shadcn-ui/ui, transforms all components with ts-morph and opens a pull request.",
    render: ({ totalComponents }) => (
      <>
        <p>
          The <code>sync-upstream.yml</code> workflow runs once a day on the <code>dev</code>{" "}
          branch to keep all {totalComponents} Base UI components in sync with{" "}
          <code>shadcn-ui/ui</code>:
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
            <code>classes.json</code>, then runs the checks: <code>tsc --noEmit</code>, the
            transformer&apos;s unit tests, a Vite and Tailwind CSS v4 build,{" "}
            <code>shadcn registry validate</code>, an install of every component into a fresh
            project, and the style comparison against upstream.
          </li>
          <li>
            Opens a pull request against <code>dev</code> with the diff and the result of each
            check.
          </li>
        </ol>

        <h2>Releases</h2>
        <p>
          The install commands read the <code>main</code> branch, and <code>main</code> only moves
          when a release is cut. A release re-runs every check on <code>dev</code>, tags the commit
          (the current one is <code>{RELEASE_TAG}</code>) and fast-forwards <code>main</code> to
          it. Merging a sync pull request does not change what you install until the next release.
        </p>

        <h2>Workspace commands</h2>
        <pre>
          <code>{`pnpm run bootstrap:extract   # Extract Bootstrap 5 component/state classes
pnpm run sync                # Fetch upstream Base UI components and run AST transforms
pnpm run typecheck           # Typecheck transformer and playground
pnpm run test                # Transformer unit tests
pnpm run playground:dev      # Start this site locally
pnpm run playground:build    # Build the site and verify Tailwind v4 compilation
pnpm run registry:validate   # Validate root registry.json against shadcn schema
pnpm run test:install -- --all   # Install every component into a fresh app and build it
pnpm run test:compare        # Compare computed styles with upstream in Chrome`}</code>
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
