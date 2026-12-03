import { CheckIcon, CopyIcon } from "lucide-react";
import { useCallback, useState } from "react";

export function useCopy(text: string, resetMs = 1500) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(() => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), resetMs);
  }, [text, resetMs]);
  return { copied, copy };
}

interface InstallCommandProps {
  command: string;
  className?: string;
}

/** Dark charcoal install-command field (DESIGN.md §4). Looks identical in both color modes. */
export function InstallCommand({ command, className = "" }: InstallCommandProps) {
  const { copied, copy } = useCopy(command);
  return (
    <div
      className={`flex items-center gap-3 rounded-md bg-band pl-4 pr-2 py-2.5 font-mono text-body text-band-muted ${className}`}
    >
      <span aria-hidden="true" className="select-none text-band-accent">
        $
      </span>
      <code className="min-w-0 flex-1 truncate">{command}</code>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy install command"}
        onClick={copy}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-[4px] text-white/80 transition-colors hover:bg-band-raised hover:text-white"
      >
        {copied ? <CheckIcon className="size-4 text-brand-on-dark" /> : <CopyIcon className="size-4" />}
      </button>
    </div>
  );
}
