import { CheckIcon, CopyIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "../../../../registry/ui/button";
import { useShikiLines } from "../hooks/use-shiki-lines";
import type { ClassDocEntry } from "./ClassReferenceTable";

interface CssComparisonViewProps {
  componentName: string;
  cssCode: string;
  entries: ClassDocEntry[];
  highlightedClass?: string | null;
}

function buildUpstreamExtractedPreview(entries: ClassDocEntry[]): string {
  if (entries.length === 0) {
    return "// No inline utility strings extracted for this component.\n";
  }

  return entries
    .map((entry) => {
      const aliasSuffix =
        entry.aliases.length > 0
          ? ` (aliases: ${entry.aliases.map((a) => `.${a}`).join(", ")})`
          : "";
      return [
        `// ${entry.target} -> .${entry.className}${aliasSuffix}`,
        `className=${JSON.stringify(entry.utilities)}`,
      ].join("\n");
    })
    .join("\n\n");
}

function buildRegistryInjectionJson(entries: ClassDocEntry[]): string {
  if (entries.length === 0) {
    return JSON.stringify({ css: {} }, null, 2);
  }

  const layerRules: Record<string, Record<string, Record<string, never>>> = {};
  for (const entry of entries) {
    const selector = [entry.className, ...entry.aliases]
      .map((name) => `.${name}`)
      .join(", ");
    layerRules[selector] = {
      [`@apply ${entry.utilities}`]: {},
    };
  }

  return JSON.stringify(
    {
      css: {
        "@layer components": layerRules,
      },
    },
    null,
    2
  );
}

function findHighlightedCssLineSet(
  cssLines: string[],
  highlightedClass: string | null
): Set<number> {
  const matched = new Set<number>();
  if (!highlightedClass) return matched;

  const target = `.${highlightedClass}`;
  for (let i = 0; i < cssLines.length; i++) {
    const line = cssLines[i];
    if (
      line.includes(`${target},`) ||
      line.includes(`${target} {`) ||
      line.trim() === target
    ) {
      // Walk backward to include any preceding selector in a comma-separated group
      let start = i;
      while (start > 0 && cssLines[start - 1].trim().endsWith(",")) {
        start--;
      }
      // Walk forward until the closing brace of this CSS rule block
      let end = i;
      while (end < cssLines.length && !cssLines[end].includes("}")) {
        end++;
      }
      for (let k = start; k <= Math.min(end, cssLines.length - 1); k++) {
        matched.add(k);
      }
    }
  }
  return matched;
}

export function CssComparisonView({
  componentName,
  cssCode,
  entries,
  highlightedClass = null,
}: CssComparisonViewProps) {
  const [rightMode, setRightMode] = useState<"upstream" | "registry">("upstream");
  const [copied, setCopied] = useState(false);

  const upstreamPreview = useMemo(
    () => buildUpstreamExtractedPreview(entries),
    [entries]
  );
  const registryJsonPreview = useMemo(
    () => buildRegistryInjectionJson(entries),
    [entries]
  );

  const rightCode = rightMode === "upstream" ? upstreamPreview : registryJsonPreview;
  const rightLang = rightMode === "upstream" ? "tsx" : "json";

  const cssRawLines = useMemo(
    () => cssCode.replace(/\r\n/g, "\n").split("\n"),
    [cssCode]
  );
  const rightRawLines = useMemo(
    () => rightCode.replace(/\r\n/g, "\n").split("\n"),
    [rightCode]
  );

  const cssHighlighted = useShikiLines(cssCode, "css");
  const rightHighlighted = useShikiLines(rightCode, rightLang);

  const highlightedCssLineSet = useMemo(
    () => findHighlightedCssLineSet(cssRawLines, highlightedClass),
    [cssRawLines, highlightedClass]
  );

  const copyCss = () => {
    navigator.clipboard?.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="rounded-lg border overflow-hidden bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">
            {entries.length} {entries.length === 1 ? "CSS rule" : "CSS rules"}
          </span>
          <span>·</span>
          <span className="font-mono">registry/styles/{componentName}.css</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="xs"
            variant={rightMode === "upstream" ? "default" : "outline"}
            onClick={() => setRightMode("upstream")}
          >
            Compare: Upstream Utilities
          </Button>
          <Button
            size="xs"
            variant={rightMode === "registry" ? "default" : "outline"}
            onClick={() => setRightMode("registry")}
          >
            Compare: registry.json Injection
          </Button>
          <Button
            size="xs"
            variant="ghost"
            onClick={copyCss}
            aria-label="Copy generated CSS"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? "Copied" : "Copy CSS"}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left Pane: Generated TidyCN CSS */}
        <div className="border-b lg:border-b-0 lg:border-r border-border/60 min-w-0">
          <div className="border-b bg-muted/20 px-3 py-1.5 text-xs font-semibold text-muted-foreground flex items-center justify-between">
            <span>TidyCN CSS (@layer components)</span>
            <span className="font-mono font-normal">css</span>
          </div>
          <div className="max-h-[560px] overflow-auto font-mono text-xs leading-5 py-1">
            {cssRawLines.map((rawLine, idx) => {
              const isHighlighted = highlightedCssLineSet.has(idx);
              return (
                <div
                  key={idx}
                  className={`flex min-w-0 ${
                    isHighlighted
                      ? "bg-amber-500/15 ring-1 ring-inset ring-amber-500/40"
                      : ""
                  }`}
                >
                  <span className="w-9 shrink-0 select-none px-2 text-right text-xs text-muted-foreground/70 border-r border-border/40">
                    {idx + 1}
                  </span>
                  <pre className="flex-1 whitespace-pre-wrap break-all px-3 py-0.5">
                    {cssHighlighted?.[idx] ?? rawLine}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Upstream Inline Utilities or registry.json CSS Injection */}
        <div className="min-w-0">
          <div className="border-b bg-muted/20 px-3 py-1.5 text-xs font-semibold text-muted-foreground flex items-center justify-between">
            <span>
              {rightMode === "upstream"
                ? "Upstream Inline Utilities (Extracted from JSX)"
                : "registry.json css Payload (Injected by shadcn add)"}
            </span>
            <span className="font-mono font-normal">{rightLang}</span>
          </div>
          <div className="max-h-[560px] overflow-auto font-mono text-xs leading-5 py-1">
            {rightRawLines.map((rawLine, idx) => {
              const isHighlighted =
                Boolean(highlightedClass) &&
                rawLine.includes(`.${highlightedClass}`);
              return (
                <div
                  key={idx}
                  className={`flex min-w-0 ${
                    isHighlighted
                      ? "bg-amber-500/15 ring-1 ring-inset ring-amber-500/40"
                      : ""
                  }`}
                >
                  <span className="w-9 shrink-0 select-none px-2 text-right text-xs text-muted-foreground/70 border-r border-border/40">
                    {idx + 1}
                  </span>
                  <pre className="flex-1 whitespace-pre-wrap break-all px-3 py-0.5">
                    {rightHighlighted?.[idx] ?? rawLine}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
