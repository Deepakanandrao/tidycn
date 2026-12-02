import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "../../../../registry/ui/button";
import { BMC_URL, BuyMeACoffeeButton } from "./BuyMeACoffeeButton";

interface HomePageProps {
  totalComponents: number;
  totalLiveDemos: number;
  totalClasses: number;
  totalAliases: number;
  onOpenGallery: () => void;
  onOpenInspector: (component?: string) => void;
  onOpenClasses: () => void;
}

const QUICK_INSTALL_CMD = "npx shadcn@latest add Deepakanandrao/tidycn/button";

export function HomePage({
  totalComponents,
  totalLiveDemos,
  totalClasses,
  totalAliases,
  onOpenGallery,
  onOpenInspector,
  onOpenClasses,
}: HomePageProps) {
  const [copied, setCopied] = useState(false);

  const copyInstall = () => {
    navigator.clipboard?.writeText(QUICK_INSTALL_CMD);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-10 max-w-4xl">
      {/* Intro & Quick Start */}
      <section className="space-y-4 border-b pb-8">
        <p className="text-xs font-bold text-muted-foreground">
          {totalComponents} Base UI components · {totalClasses} .tcn-* classes ·{" "}
          {totalAliases} Bootstrap aliases · Tailwind CSS v4
        </p>

        <h2 className="text-xl font-bold tracking-tight">
          Clean, Bootstrap-styled shadcn/ui Base UI components without utility clutter in JSX.
        </h2>

        <p className="text-sm text-muted-foreground leading-relaxed">
          TidyCN is a self-updating GitHub Registry for <strong className="text-foreground">shadcn/ui Base UI</strong>{" "}
          (<code className="text-xs font-mono font-bold text-foreground">@base-ui/react</code>). It
          keeps every upstream primitive, prop type, and accessibility attribute intact while
          replacing long multi-line Tailwind strings in JSX with short, predictable{" "}
          <code className="text-xs font-mono font-bold text-foreground">.tcn-*</code> classes
          inside Tailwind CSS v4 <code className="text-xs font-mono font-bold text-foreground">@layer components</code>.
        </p>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs font-mono w-fit max-w-full">
          <span className="truncate">{QUICK_INSTALL_CMD}</span>
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label="Copy install command"
            onClick={copyInstall}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button size="sm" onClick={onOpenGallery}>
            Browse Live Gallery ({totalLiveDemos})
          </Button>
          <Button size="sm" variant="outline" onClick={() => onOpenInspector("button")}>
            Inspect JSX &amp; CSS Diffs ({totalComponents})
          </Button>
          <Button size="sm" variant="outline" onClick={onOpenClasses}>
            Explore Class Reference ({totalClasses})
          </Button>
        </div>
      </section>

      {/* Why TidyCN Exists */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold">Why TidyCN Exists</h3>

        <p className="text-sm text-muted-foreground leading-relaxed">
          Modern <strong className="text-foreground">shadcn/ui</strong> components give you full
          code ownership, but reading and maintaining components stuffed with 30 to 60 inline
          Tailwind utilities per element turns JSX into visual noise. Wrapping everything in a
          closed npm package solves readability at the cost of losing shadcn&apos;s copy-and-own
          model.
        </p>

        <p className="text-sm text-muted-foreground leading-relaxed">
          TidyCN gives you both. Every component stays plain TypeScript in your repository,
          installed directly from GitHub with the standard{" "}
          <code className="text-xs font-mono font-bold text-foreground">shadcn</code> CLI. Visual
          utilities move into per-component{" "}
          <code className="text-xs font-mono font-bold text-foreground">@layer components</code>{" "}
          rules with Bootstrap-familiar names and aliases (for example,{" "}
          <code className="text-xs font-mono font-bold text-foreground">.tcn-btn-destructive</code>{" "}
          and{" "}
          <code className="text-xs font-mono font-bold text-foreground">.tcn-btn-danger</code>,{" "}
          <code className="text-xs font-mono font-bold text-foreground">.tcn-form-control</code>,{" "}
          <code className="text-xs font-mono font-bold text-foreground">.tcn-modal-content</code>
          ). Because every rule sits in{" "}
          <code className="text-xs font-mono font-bold text-foreground">@layer components</code>,
          any Tailwind utility you pass through{" "}
          <code className="text-xs font-mono font-bold text-foreground">className</code> wins
          cleanly without{" "}
          <code className="text-xs font-mono font-bold text-foreground">!important</code>.
        </p>

        <div className="grid gap-4 md:grid-cols-2 pt-2">
          <div className="rounded-lg border p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-foreground">Zero Logic Drift</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Base UI primitives, exported{" "}
              <code className="font-mono font-bold text-foreground">*Variants</code> helpers,{" "}
              <code className="font-mono font-bold text-foreground">data-slot</code> attributes, and
              TypeScript prop interfaces remain identical to upstream.
            </p>
          </div>

          <div className="rounded-lg border p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-foreground">Per-Component CSS Injection</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Installing <code className="font-mono font-bold text-foreground">button</code> injects
              only button rules into your Tailwind v4 stylesheet—no unused CSS and no missing
              optional plugin tokens.
            </p>
          </div>
        </div>
      </section>

      {/* How Automatic Updates Work */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold">How It Updates Automatically</h3>

        <p className="text-sm text-muted-foreground leading-relaxed">
          TidyCN never relies on fragile regexes or manual copy-pasting. A scheduled GitHub Actions
          workflow (<code className="text-xs font-mono font-bold text-foreground">sync-upstream.yml</code>)
          runs daily to keep all {totalComponents} Base UI components synchronized with upstream{" "}
          <code className="text-xs font-mono font-bold text-foreground">shadcn-ui/ui</code>:
        </p>

        <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground leading-relaxed">
          <li>
            <strong className="text-foreground">Upstream SHA check:</strong> Compares the latest{" "}
            <code className="text-xs font-mono font-bold text-foreground">shadcn-ui/ui</code>{" "}
            <code className="text-xs font-mono font-bold text-foreground">main</code> commit against{" "}
            <code className="text-xs font-mono font-bold text-foreground">.upstream-sha</code> and
            exits immediately when nothing changed.
          </li>
          <li>
            <strong className="text-foreground">Deterministic AST transform:</strong> Uses{" "}
            <code className="text-xs font-mono font-bold text-foreground">ts-morph</code> and{" "}
            <code className="text-xs font-mono font-bold text-foreground">mapping.json</code> to
            extract <code className="text-xs font-mono font-bold text-foreground">cva()</code> and{" "}
            <code className="text-xs font-mono font-bold text-foreground">data-slot</code> utilities
            while preserving Tailwind v4 marker tokens (
            <code className="text-xs font-mono font-bold text-foreground">group/*</code>,{" "}
            <code className="text-xs font-mono font-bold text-foreground">peer/*</code>,{" "}
            <code className="text-xs font-mono font-bold text-foreground">@container/*</code>) in
            JSX.
          </li>
          <li>
            <strong className="text-foreground">Hash-based drift detection:</strong> Tracks SHA-256
            hashes of every upstream utility string so styling updates refresh the generated CSS
            automatically without renaming your{" "}
            <code className="text-xs font-mono font-bold text-foreground">.tcn-*</code> classes.
          </li>
          <li>
            <strong className="text-foreground">Docs &amp; validation gates:</strong> Regenerates{" "}
            <code className="text-xs font-mono font-bold text-foreground">registry.json</code>,{" "}
            <code className="text-xs font-mono font-bold text-foreground">CLASSES.md</code>, and{" "}
            <code className="text-xs font-mono font-bold text-foreground">classes.json</code>, runs{" "}
            <code className="text-xs font-mono font-bold text-foreground">tsc --noEmit</code>,
            compiles all CSS rules with Vite + Tailwind CSS v4, validates the registry with{" "}
            <code className="text-xs font-mono font-bold text-foreground">
              shadcn registry validate
            </code>
            , and opens a pull request with the exact diff.
          </li>
        </ol>
      </section>

      {/* Sponsor & Buy Me a Coffee */}
      <section className="space-y-4 rounded-lg border bg-card p-6">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-3">
            <h3 className="text-sm font-bold">Sponsor TidyCN or Buy Me a Coffee</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              TidyCN is free, open source, and sponsored by{" "}
              <a
                href="https://arktiscode.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-foreground underline underline-offset-4 hover:opacity-80"
              >
                Arktis (arktiscode.com)
              </a>
              . If TidyCN saves you time reading JSX or keeps your Base UI design system cleaner,
              consider sponsoring ongoing maintenance or buying me a coffee to support new
              components, visual checks, and automated upstream updates.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <BuyMeACoffeeButton />
              <a
                href={BMC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-muted-foreground hover:text-foreground underline underline-offset-2"
              >
                buymeacoffee.com/huesion
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <a
              href={BMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border bg-white p-2 shadow-xs hover:opacity-95 transition-opacity"
              aria-label="Scan QR code to support TidyCN on Buy Me a Coffee"
            >
              <img
                src="/bmc-qr.svg"
                alt="Buy Me a Coffee QR code for huesion"
                width={124}
                height={124}
                className="size-[124px] block"
              />
            </a>
            <span className="text-xs text-muted-foreground">Scan to buy a coffee</span>
          </div>
        </div>
      </section>
    </div>
  );
}
