import type { ReactNode } from "react";

interface PageIntroProps {
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Page intro: title → lead → optional actions (no eyebrows). */
export function PageIntro({ title, lead, actions, className = "" }: PageIntroProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <h1 className="text-title font-bold text-ink">{title}</h1>
      {lead && <p className="max-w-[65ch] text-body text-ink-body">{lead}</p>}
      {actions && <div className="flex flex-wrap items-center gap-3 pt-2">{actions}</div>}
    </div>
  );
}
