import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "../../../../registry/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../registry/ui/table";

export type ClassKind = "base" | "variant" | "slot" | "modifier";

export interface ClassDocEntry {
  component: string;
  componentTitle: string;
  className: string;
  aliases: string[];
  kind: ClassKind;
  target: string;
  meaning: string;
  utilities: string;
  utilityCount: number;
}

const KIND_STYLES: Record<ClassKind, string> = {
  base: "bg-indigo-500/15 text-indigo-700 border-indigo-500/30 dark:text-indigo-300",
  variant: "bg-amber-500/15 text-amber-800 border-amber-500/30 dark:text-amber-300",
  slot: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
  modifier: "bg-purple-500/15 text-purple-700 border-purple-500/30 dark:text-purple-300",
};

interface ClassReferenceTableProps {
  entries: ClassDocEntry[];
  showComponentColumn?: boolean;
  selectedClass?: string | null;
  onSelectClass?: (className: string | null) => void;
  onJumpToComponent?: (component: string) => void;
}

export function ClassReferenceTable({
  entries,
  showComponentColumn = false,
  selectedClass = null,
  onSelectClass,
  onJumpToComponent,
}: ClassReferenceTableProps) {
  const [copiedClass, setCopiedClass] = useState<string | null>(null);
  const [expandedUtilities, setExpandedUtilities] = useState<Record<string, boolean>>({});

  const copyClassName = (name: string) => {
    navigator.clipboard?.writeText(name);
    setCopiedClass(name);
    setTimeout(() => setCopiedClass(null), 1200);
  };

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
        No mapped classes match the current filter.
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            {showComponentColumn && <TableHead className="w-36">Component</TableHead>}
            <TableHead className="min-w-[190px]">Class</TableHead>
            <TableHead className="min-w-[170px]">Aliases</TableHead>
            <TableHead className="w-24">Type</TableHead>
            <TableHead className="min-w-[180px]">Upstream Target</TableHead>
            <TableHead className="min-w-[260px]">What It Represents</TableHead>
            <TableHead className="min-w-[150px]">Tailwind Rules</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const isSelected = selectedClass === entry.className;
            const isExpanded = Boolean(expandedUtilities[entry.className]);

            return (
              <TableRow
                key={`${entry.component}:${entry.className}`}
                onClick={() => {
                  if (onSelectClass) {
                    onSelectClass(isSelected ? null : entry.className);
                  }
                }}
                className={`${onSelectClass ? "cursor-pointer" : ""} ${
                  isSelected
                    ? "bg-sky-500/10 hover:bg-sky-500/15"
                    : "hover:bg-muted/30"
                }`}
              >
                {showComponentColumn && (
                  <TableCell className="align-top py-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onJumpToComponent?.(entry.component);
                      }}
                      className="text-xs font-medium text-foreground hover:underline text-left"
                    >
                      {entry.componentTitle}
                    </button>
                  </TableCell>
                )}

                <TableCell className="align-top py-2.5">
                  <div className="flex items-center gap-1.5">
                    <code
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-mono font-semibold ${
                        isSelected
                          ? "bg-sky-600 text-white border-sky-600"
                          : "bg-sky-500/10 text-sky-800 border-sky-500/30 dark:text-sky-300"
                      }`}
                    >
                      .{entry.className}
                    </code>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      title={`Copy "${entry.className}"`}
                      aria-label={`Copy ${entry.className}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        copyClassName(entry.className);
                      }}
                    >
                      {copiedClass === entry.className ? <CheckIcon /> : <CopyIcon />}
                    </Button>
                  </div>
                </TableCell>

                <TableCell className="align-top py-2.5">
                  {entry.aliases.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {entry.aliases.map((alias) => (
                        <code
                          key={alias}
                          className="inline-flex items-center rounded-md border border-teal-500/30 bg-teal-500/10 px-1.5 py-0.5 text-[11px] font-mono text-teal-800 dark:text-teal-300"
                        >
                          .{alias}
                        </code>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>

                <TableCell className="align-top py-2.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${KIND_STYLES[entry.kind]}`}
                  >
                    {entry.kind}
                  </span>
                </TableCell>

                <TableCell className="align-top py-2.5">
                  <code className="text-[11px] font-mono text-muted-foreground whitespace-normal break-all">
                    {entry.target}
                  </code>
                </TableCell>

                <TableCell className="align-top py-2.5 text-xs text-foreground whitespace-normal leading-relaxed">
                  {entry.meaning}
                </TableCell>

                <TableCell className="align-top py-2.5 whitespace-normal">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedUtilities((prev) => ({
                        ...prev,
                        [entry.className]: !prev[entry.className],
                      }));
                    }}
                    className="text-[11px] font-mono text-muted-foreground hover:text-foreground underline underline-offset-2"
                  >
                    {isExpanded
                      ? "Hide utilities"
                      : `${entry.utilityCount} ${entry.utilityCount === 1 ? "utility" : "utilities"}`}
                  </button>
                  {isExpanded && (
                    <div className="mt-1.5 rounded-md border bg-muted/40 p-2 font-mono text-[11px] text-muted-foreground break-all">
                      @apply {entry.utilities};
                    </div>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
