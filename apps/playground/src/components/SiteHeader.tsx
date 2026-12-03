import { GithubIcon, MoonIcon, SunIcon } from "lucide-react";
import { href, type Section } from "../hooks/use-hash-route";
import { BrandLogo } from "./BrandLogo";

interface SiteHeaderProps {
  active: Section;
  dark: boolean;
  onToggleDark: () => void;
}

const NAV: Array<{ id: Section; label: string; to: string }> = [
  { id: "home", label: "Home", to: href.home() },
  { id: "docs", label: "Docs", to: href.docs() },
  { id: "components", label: "Components", to: href.components() },
  { id: "gallery", label: "Gallery", to: href.gallery() },
  { id: "classes", label: "Classes", to: href.classes() },
];

export function SiteHeader({ active, dark, onToggleDark }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="site-container flex h-16 items-center gap-6 md:h-20 md:gap-10">
        <a href={href.home()} className="flex shrink-0 items-center" aria-label="Tidycn home">
          <BrandLogo className="h-8 w-auto md:h-9" />
        </a>

        <nav
          aria-label="Primary"
          className="-mb-px flex h-full min-w-0 flex-1 items-stretch gap-1 overflow-x-auto md:gap-2"
        >
          {NAV.map((item) => {
            const isActive = item.id === active;
            return (
              <a
                key={item.id}
                href={item.to}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex shrink-0 items-center px-3 text-body font-semibold transition-colors md:px-4 ${
                  isActive ? "text-ink" : "text-ink hover:text-brand"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 bg-brand"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3 md:gap-5">
          <a
            href="https://github.com/Deepakanandrao/tidycn"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 text-body font-normal text-ink-muted transition-colors hover:text-ink sm:inline-flex"
          >
            <GithubIcon className="size-4" />
            GitHub
          </a>
          <a
            href="https://arktiscode.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-body font-normal text-ink-muted transition-colors hover:text-ink lg:inline"
          >
            Sponsor
          </a>
          <button
            type="button"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={onToggleDark}
            className="inline-flex size-9 items-center justify-center rounded-[4px] text-ink transition-colors hover:bg-surface-alt hover:text-brand"
          >
            {dark ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
