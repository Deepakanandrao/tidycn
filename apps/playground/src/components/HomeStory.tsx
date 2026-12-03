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
    title: "Shorter component files",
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
        With a list of utilities on each element, it is easy to fix things on the spot, and the
        copies drift apart. A class is one named definition. Change{" "}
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
            Many of our projects at Huesion and Arktis are built on shadcn/ui components. Believe
            it or not, we still read that code and have to maintain it, so I made Tidycn for myself
            first.
          </p>
          <p className="max-w-[60ch] text-body font-normal text-ink-body">
            Tailwind CSS is good, and I&apos;m keeping it. A component written with it can get
            long-winded, though, like the first file below.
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
            moves the line into a stylesheet under one class name, and the utilities stay Tailwind.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4">
            <h3 className="text-heading font-semibold text-ink">
              What we learned from inline styles
            </h3>
            <p className="max-w-[60ch] text-body font-normal text-ink-body">
              Years ago most of us stopped writing inline styles. They made markup hard to read,
              and the same declarations were copied onto every element, so one design change meant
              finding every copy. A style attribute also says how an element looks without saying
              what it is. A class name like <code className="site-code">btn-danger</code> says
              both.
            </p>
            <p className="max-w-[60ch] text-body font-normal text-ink-body">
              Tailwind fixed a lot of that. It added hover states and breakpoints, which inline
              styles never had, and it gave everyone a shared scale. The styles do live in the
              markup again, though, and I find some of the syntax harder to read than the CSS
              behind it.
              {UPSTREAM_ARBITRARY_VALUE_CLASS &&
                " My favourite example is one class on the secondary button in shadcn/ui:"}
            </p>
            {UPSTREAM_ARBITRARY_VALUE_CLASS && (
              <>
                <pre className="rounded-md bg-band p-5 font-mono text-body break-all whitespace-pre-wrap text-white">
                  <code>{UPSTREAM_ARBITRARY_VALUE_CLASS}</code>
                </pre>
                <p className="max-w-[60ch] text-body font-normal text-ink-body">
                  That is a CSS function inside a class name, with underscores where the spaces
                  were. It works fine, and it takes me a while to read.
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
            Tidycn is one opinion about where styles belong, and it is mostly a matter of taste.
            Use it if you need it and you like the idea. If utilities in the markup suit you,
            shadcn/ui is good as it ships and you can skip Tidycn with a clear conscience.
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
