import {
  TIDYCN_INPUT_CLASS_STRING,
  TIDYCN_INPUT_CSS,
  TIDYCN_INPUT_SOURCE,
  UPSTREAM_ARBITRARY_VALUE_CLASS,
  UPSTREAM_INPUT_CLASS_STRING,
  UPSTREAM_INPUT_SOURCE,
  UPSTREAM_INPUT_UTILITY_COUNT,
} from "../data/story-sample";
import { href } from "../hooks/use-hash-route";

/** A source file on a dark panel. The class list is lit so the eye finds it. */
function SourcePanel({
  label,
  code,
  highlight,
  tidy = false,
}: {
  label: string;
  code: string;
  highlight: string;
  tidy?: boolean;
}) {
  const at = highlight ? code.indexOf(highlight) : -1;
  return (
    <figure className="min-w-0 space-y-3 rounded-lg bg-band p-6">
      <figcaption
        className={`font-sans text-body font-semibold ${tidy ? "text-band-accent" : "text-band-muted"}`}
      >
        {label}
      </figcaption>
      <pre className="font-mono text-body [overflow-wrap:anywhere] whitespace-pre-wrap text-band-muted">
        <code>
          {at < 0 ? (
            code
          ) : (
            <>
              {code.slice(0, at)}
              <span className="text-white">{highlight}</span>
              {code.slice(at + highlight.length)}
            </>
          )}
        </code>
      </pre>
    </figure>
  );
}

const REASONS = [
  {
    title: "A file you can read",
    body: (
      <>
        The component shows the element, its props and one class name. The styles are in a CSS
        file with the component&apos;s name.
      </>
    ),
  },
  {
    title: "One definition per component",
    body: (
      <>
        When styles are a list on each element, the quick fix is to edit the list in front of you,
        and the copies drift apart. A class is one named definition. Change{" "}
        <code className="site-code">.tcn-btn</code> and every button follows. For one exception,
        pass a utility in <code className="site-code">className</code> and it overrides the class.
      </>
    ),
  },
  {
    title: "Classes that work outside React",
    body: (
      <>
        Once Tailwind has built it, <code className="site-code">.tcn-btn</code> is ordinary CSS.
        You can put it on a link in server-rendered HTML or in content from a CMS, where there is
        no <code className="site-code">Button</code> component to import.
      </>
    ),
  },
  {
    title: "Style and logic in separate files",
    body: (
      <>
        A style change touches a CSS file and a behaviour change touches a TSX file, so a review
        of one does not include the other.
      </>
    ),
  },
];

export function HomeStory() {
  return (
    <section className="bg-surface">
      <div className="site-container space-y-16 py-16 md:py-section">
        <div className="max-w-3xl space-y-4">
          <h2 className="text-title font-bold text-ink">Why I made this</h2>
          <p className="max-w-[60ch] text-body font-normal text-ink-body">
            I made Tidycn for myself, and I use it in my own work. Believe it or not, some of us
            still read code and have to maintain it.
          </p>
          <p className="max-w-[60ch] text-body font-normal text-ink-body">
            Tailwind CSS is good, but a component written with it often looks like the first file
            below.
          </p>
        </div>

        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <SourcePanel
              label="shadcn/ui · input.tsx"
              code={UPSTREAM_INPUT_SOURCE}
              highlight={UPSTREAM_INPUT_CLASS_STRING}
            />
            <div className="grid min-w-0 gap-6">
              <SourcePanel
                tidy
                label="Tidycn · input.tsx"
                code={TIDYCN_INPUT_SOURCE}
                highlight={TIDYCN_INPUT_CLASS_STRING}
              />
              <SourcePanel
                tidy
                label="Tidycn · input.css"
                code={TIDYCN_INPUT_CSS}
                highlight={UPSTREAM_INPUT_CLASS_STRING}
              />
            </div>
          </div>
          <p className="max-w-[65ch] text-body font-normal text-ink-body">
            That <code className="site-code">className</code> is {UPSTREAM_INPUT_UTILITY_COUNT}{" "}
            utilities on one line, {UPSTREAM_INPUT_CLASS_STRING.length} characters long. Tidycn
            moves the line into a stylesheet under one class name. The utilities are still
            Tailwind.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4">
            <h3 className="text-heading font-semibold text-ink">
              We left inline styles behind for good reasons
            </h3>
            <p className="max-w-[60ch] text-body font-normal text-ink-body">
              Inline styles made markup hard to read. The same declarations were copied onto every
              element, so one design change meant finding every copy. A style attribute also says
              how an element looks without saying what it is; a class name like{" "}
              <code className="site-code">btn-danger</code> says both.
            </p>
            <p className="max-w-[60ch] text-body font-normal text-ink-body">
              Tailwind added what inline styles could not do, such as hover states and breakpoints,
              and it gave everyone a shared scale. The styles are back in the markup all the same,
              in a syntax I find harder to read than the CSS it replaces.
              {UPSTREAM_ARBITRARY_VALUE_CLASS && " This is one class on the secondary button in shadcn/ui:"}
            </p>
            {UPSTREAM_ARBITRARY_VALUE_CLASS && (
              <>
                <pre className="rounded-md bg-band p-5 font-mono text-body break-all whitespace-pre-wrap text-white">
                  <code>{UPSTREAM_ARBITRARY_VALUE_CLASS}</code>
                </pre>
                <p className="max-w-[60ch] text-body font-normal text-ink-body">
                  It is a CSS function written inside a class name, with underscores where the
                  spaces were.
                </p>
              </>
            )}
          </div>

          <div className="space-y-6">
            <h3 className="text-heading font-semibold text-ink">What a class name gives me</h3>
            <dl className="space-y-6">
              {REASONS.map((reason) => (
                <div key={reason.title} className="space-y-1.5">
                  <dt className="text-body font-semibold text-ink">{reason.title}</dt>
                  <dd className="text-body font-normal text-ink-body">{reason.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="site-card space-y-4 md:p-10">
          <h3 className="text-heading font-semibold text-ink">This is an opinionated project</h3>
          <p className="max-w-[65ch] text-body font-normal text-ink-body">
            Tidycn is one opinion about where styles belong. Use it if you need it and you agree
            with that opinion. If utilities in the markup suit you, shadcn/ui is good as it ships
            and you can ignore this project.
          </p>
          <a href={href.docs("trade-offs")} className="site-link">
            Read the trade-offs
            <span className="site-link-chevron">›</span>
          </a>
        </div>
      </div>
    </section>
  );
}
