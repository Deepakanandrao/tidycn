import type { ReactNode } from "react";

interface ComparisonPanelsProps {
  upstream: ReactNode;
  tidy: ReactNode;
}

/**
 * Upstream vs Tidycn side-by-side (DESIGN.md §4 "Comparison panels").
 * The demo area inherits shadcn tokens so components render as they ship.
 */
export function ComparisonPanels({ upstream, tidy }: ComparisonPanelsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="overflow-hidden rounded-lg bg-surface-alt p-1.5">
        <div className="flex items-center gap-2 px-4 py-2.5 text-body">
          <span className="font-semibold text-ink">Upstream</span>
          <span className="text-ink-muted">· shadcn/ui Base UI</span>
        </div>
        <div className="rounded-md bg-background p-5 text-foreground">{upstream}</div>
      </div>
      <div className="overflow-hidden rounded-lg bg-surface-alt p-1.5">
        <div className="flex items-center gap-2 px-4 py-2.5 text-body">
          <span className="font-semibold text-brand-strong">Tidycn</span>
          <span className="font-mono text-ink-muted">· .tcn-*</span>
        </div>
        <div className="rounded-md bg-background p-5 text-foreground">{tidy}</div>
      </div>
    </div>
  );
}
