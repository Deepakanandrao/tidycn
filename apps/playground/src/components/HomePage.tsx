import {
  LayersIcon,
  PaletteIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TagIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { href } from "../hooks/use-hash-route";
import { BMC_URL, BuyMeACoffeeButton } from "./BuyMeACoffeeButton";
import { InstallCommand } from "./InstallCommand";

interface HomePageProps {
  totalComponents: number;
  totalLiveDemos: number;
  totalClasses: number;
  totalAliases: number;
}

const QUICK_INSTALL_CMD = "npx shadcn@latest add Deepakanandrao/tidycn/button";

const NORMAL_USAGE_SNIPPET = `import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export function DeleteAccount() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delete account</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Type DELETE to confirm" />
      </CardContent>
      <CardFooter>
        <Button variant="destructive">Delete</Button>
      </CardFooter>
    </Card>
  )
}`;

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="space-y-1">
      <div className="font-mono text-title font-bold text-ink">{value}</div>
      <div className="text-body font-normal text-ink-muted">{label}</div>
    </div>
  );
}

function SectionHeading({
  title,
  lead,
  onDark = false,
}: {
  title: ReactNode;
  lead?: ReactNode;
  onDark?: boolean;
}) {
  return (
    <div className="max-w-3xl space-y-4">
      <h2 className={`text-title font-bold ${onDark ? "text-white" : "text-ink"}`}>{title}</h2>
      {lead && (
        <p className={`max-w-[60ch] text-body font-normal ${onDark ? "text-band-muted" : "text-ink-body"}`}>
          {lead}
        </p>
      )}
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="site-card-on-alt space-y-4">
      <div className="inline-flex size-12 items-center justify-center rounded-md bg-surface-alt text-brand-strong">
        {icon}
      </div>
      <h3 className="text-heading font-semibold text-ink">{title}</h3>
      <p className="text-body font-normal text-ink-muted">{children}</p>
    </div>
  );
}

export function HomePage({
  totalComponents,
  totalLiveDemos,
  totalClasses,
  totalAliases,
}: HomePageProps) {
  return (
    <div>
      {/* Hero */}
      <section className="bg-surface">
        <div className="site-container py-16 md:py-24 lg:py-band">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-title font-bold text-ink">
              Bootstrap-style classes for shadcn/ui Base UI
            </h1>
            <p className="max-w-[58ch] text-body font-normal text-ink-body">
              Tidycn transforms upstream shadcn/ui Base UI components with{" "}
              <code className="site-code">ts-morph</code>, moving long Tailwind utility strings into{" "}
              <code className="site-code">@layer components</code> as short{" "}
              <code className="site-code">.tcn-*</code> classes. A daily GitHub Actions workflow
              keeps the registry up to date with upstream.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href={href.docs()} className="site-btn-primary">
                Get started
              </a>
              <a href={href.components()} className="site-btn-secondary">
                Browse components
              </a>
            </div>
            <InstallCommand command={QUICK_INSTALL_CMD} className="max-w-2xl" />
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="bg-surface-alt">
        <div className="site-container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          <Stat value={totalComponents} label="Base UI components" />
          <Stat value={totalClasses} label=".tcn-* classes" />
          <Stat value={totalAliases} label="Bootstrap aliases" />
          <Stat value={totalLiveDemos} label="Side-by-side demos" />
        </div>
      </section>

      {/* Statement band */}
      <section className="bg-band text-white">
        <div className="site-container grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-section">
          <div className="space-y-6">
            <SectionHeading
              onDark
              title="Keep code ownership without 50 utilities per element"
              lead="With shadcn/ui you own the component source, but JSX packed with dozens of Tailwind classes per element gets noisy fast. Moving components into an npm package cleans up the markup at the cost of direct source control. Tidycn keeps plain TypeScript files in your repo and moves the visual rules into per-component CSS."
            />
            <a href={href.docs("why-tidycn")} className="site-btn-primary">
              Read why it exists
            </a>
          </div>
          <div className="overflow-x-auto rounded-lg bg-band-raised p-6">
            <pre className="font-mono text-body leading-relaxed text-white">
              <code>{NORMAL_USAGE_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Explore */}
      <section className="bg-surface">
        <div className="site-container space-y-12 py-16 md:py-section">
          <SectionHeading
            title="Browse the registry"
            lead="Open any component to compare the live Base UI output, inspect its classes, and read the JSX diff against upstream."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                to: href.components(),
                title: "Components",
                desc: `${totalComponents} Base UI components with install commands, class tables, JSX diffs, and generated CSS.`,
                icon: <LayersIcon className="size-6" />,
              },
              {
                to: href.gallery(),
                title: "Gallery",
                desc: `${totalLiveDemos} interactive demos showing upstream Base UI next to Tidycn with the same tokens and props.`,
                icon: <PaletteIcon className="size-6" />,
              },
              {
                to: href.classes(),
                title: "Classes",
                desc: `Search all ${totalClasses} .tcn-* classes and ${totalAliases} Bootstrap aliases, also exported to CLASSES.md and classes.json.`,
                icon: <TagIcon className="size-6" />,
              },
            ].map((card) => (
              <a key={card.title} href={card.to} className="site-card-link group flex flex-col gap-4">
                <div className="inline-flex size-12 items-center justify-center rounded-md bg-brand-soft text-brand-strong">
                  {card.icon}
                </div>
                <h3 className="text-heading font-semibold text-ink">{card.title}</h3>
                <p className="flex-1 text-body font-normal text-ink-muted">{card.desc}</p>
                <span className="site-link mt-2">
                  View {card.title.toLowerCase()}
                  <span className="site-link-chevron">›</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="bg-surface-alt">
        <div className="site-container space-y-12 py-16 md:py-section">
          <SectionHeading
            title="What stays the same and what moves"
            lead="You install components with the standard shadcn CLI and keep plain TypeScript files in your repository."
          />
          <div className="grid gap-6 md:grid-cols-2">
            <FeatureCard icon={<ShieldCheckIcon className="size-6" />} title="Zero logic drift">
              Base UI primitives, exported <code className="site-code">*Variants</code> helpers,{" "}
              <code className="site-code">data-slot</code> attributes, and TypeScript prop
              interfaces match upstream.
            </FeatureCard>
            <FeatureCard icon={<LayersIcon className="size-6" />} title="Per-component CSS">
              Installing <code className="site-code">button</code> adds only the button rules to
              your Tailwind v4 stylesheet.
            </FeatureCard>
            <FeatureCard icon={<TagIcon className="size-6" />} title="Bootstrap aliases">
              <code className="site-code">.tcn-btn-danger</code>,{" "}
              <code className="site-code">.tcn-form-control</code>, and{" "}
              <code className="site-code">.tcn-modal-content</code> work alongside the shadcn
              names. Where Bootstrap and shadcn differ, both selectors are defined.
            </FeatureCard>
            <FeatureCard
              icon={<SlidersHorizontalIcon className="size-6" />}
              title="Standard Tailwind overrides"
            >
              Every rule lives in <code className="site-code">@layer components</code>, so Tailwind
              utilities passed through <code className="site-code">className</code> take precedence
              without <code className="site-code">!important</code>.
            </FeatureCard>
          </div>
        </div>
      </section>

      {/* How it syncs */}
      <section className="bg-surface">
        <div className="site-container grid gap-12 py-16 md:py-section lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div className="space-y-6">
            <SectionHeading
              title="Daily upstream sync"
              lead="A scheduled GitHub Actions workflow checks shadcn-ui/ui every day and opens a pull request when upstream components change."
            />
            <a href={href.docs("how-sync-works")} className="site-link">
              How the sync works
              <span className="site-link-chevron">›</span>
            </a>
          </div>
          <ol className="space-y-8">
            {[
              {
                title: "Check upstream commit",
                body: "Compares the latest shadcn-ui/ui main commit against .upstream-sha and exits early if nothing changed.",
              },
              {
                title: "Run AST transform",
                body: "Uses ts-morph and mapping.json to extract cva() and data-slot utilities while leaving Tailwind v4 marker classes (group/*, peer/*, @container/*) in JSX.",
              },
              {
                title: "Track style hashes",
                body: "Hashes each upstream utility string with SHA-256 so style changes update the generated CSS while keeping existing .tcn-* names stable.",
              },
              {
                title: "Verify and open a PR",
                body: "Regenerates registry.json, CLASSES.md, and classes.json, runs tsc --noEmit, compiles with Tailwind v4, validates the registry, and opens a pull request.",
              },
            ].map((step, i) => (
              <li key={step.title} className="grid gap-4 sm:grid-cols-[3rem_1fr]">
                <span className="font-mono text-heading font-semibold text-brand-strong">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-heading font-semibold text-ink">{step.title}</h3>
                  <p className="text-body font-normal text-ink-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Sponsor */}
      <section className="bg-surface-alt">
        <div className="site-container py-16 md:py-section">
          <div className="site-card-on-alt grid gap-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div className="space-y-4">
              <h2 className="text-title font-bold text-ink">Sponsor Tidycn</h2>
              <p className="max-w-[60ch] text-body font-normal text-ink-body">
                Tidycn is free, open source, and sponsored by{" "}
                <a
                  href="https://arktiscode.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink underline underline-offset-4 hover:text-brand"
                >
                  Arktis
                </a>
                . If it saves you time working with Base UI components, consider supporting ongoing
                maintenance, visual checks, and upstream updates.
              </p>
              <div className="pt-1">
                <BuyMeACoffeeButton />
              </div>
            </div>
            <a
              href={BMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Scan QR code to support Tidycn on Buy Me a Coffee"
              className="flex flex-col items-center gap-2 justify-self-start md:justify-self-end"
            >
              <span className="block rounded-md bg-white p-2">
                <img
                  src="/bmc-qr.svg"
                  alt="Buy Me a Coffee QR code for huesion"
                  width={124}
                  height={124}
                  className="block size-[124px]"
                />
              </span>
              <span className="text-body font-normal text-ink-muted">Scan to buy a coffee</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
