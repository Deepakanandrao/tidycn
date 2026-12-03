import { href } from "../hooks/use-hash-route";
import { BrandLogo } from "./BrandLogo";
import { BuyMeACoffeeButton } from "./BuyMeACoffeeButton";

const COLUMNS: Array<{ title: string; links: Array<{ label: string; to: string; external?: boolean }> }> = [
  {
    title: "Explore",
    links: [
      { label: "Getting started", to: href.docs("getting-started") },
      { label: "Components", to: href.components() },
      { label: "Live gallery", to: href.gallery() },
      { label: "Class reference", to: href.classes() },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", to: "https://github.com/Deepakanandrao/tidycn", external: true },
      { label: "CLASSES.md", to: "https://github.com/Deepakanandrao/tidycn/blob/main/CLASSES.md", external: true },
      { label: "classes.json", to: "https://github.com/Deepakanandrao/tidycn/blob/main/classes.json", external: true },
      { label: "Report an issue", to: "https://github.com/Deepakanandrao/tidycn/issues", external: true },
    ],
  },
  {
    title: "Upstream",
    links: [
      { label: "shadcn/ui", to: "https://ui.shadcn.com", external: true },
      { label: "Base UI", to: "https://base-ui.com", external: true },
      { label: "Tailwind CSS v4", to: "https://tailwindcss.com", external: true },
      { label: "Bootstrap 5", to: "https://getbootstrap.com", external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-band text-white">
      <div className="site-container grid gap-10 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <a href={href.home()} className="inline-flex items-center" aria-label="Tidycn home">
            <BrandLogo variant="dark" className="h-8 w-auto" />
          </a>
          <p className="max-w-[36ch] text-body text-band-muted">
            Self-updating shadcn/ui registry for Base UI. Moves utility classes into per-component{" "}
            <code className="font-mono">.tcn-*</code> CSS rules.
          </p>
          <div className="pt-2">
            <BuyMeACoffeeButton />
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title} className="space-y-3">
            <p className="text-body font-semibold text-white">{col.title}</p>
            <ul className="space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.to}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="text-body font-normal text-white/80 transition-colors hover:text-brand-on-dark"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        </div>

        <div>
        <div className="site-container flex flex-wrap items-center justify-between gap-3 py-6 text-body text-ink-quiet">
          <span>
            Sponsored by{" "}
            <a
              href="https://arktiscode.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white/80 hover:text-brand-on-dark"
            >
              Arktis
            </a>
            . Free and open source.
          </span>
          <span>© {new Date().getFullYear()} TidyCN. Components © shadcn, Base UI.</span>
        </div>
        </div>
    </footer>
  );
}
