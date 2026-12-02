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
      <div className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
        No mapped classes match the current filter.
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            {showComponentColumn && <TableHead className="w-36 text-xs font-semibold">Component</TableHead>}
            <TableHead className="min-w-[190px] text-xs font-semibold">Class</TableHead>
            <TableHead className="min-w-[170px] text-xs font-semibold">Aliases</TableHead>
            <TableHead className="w-24 text-xs font-semibold">Type</TableHead>
            <TableHead className="min-w-[180px] text-xs font-semibold">Upstream Target</TableHead>
            <TableHead className="min-w-[260px] text-xs font-semibold">What It Represents</TableHead>
            <TableHead className="min-w-[150px] text-xs font-semibold">Tailwind Rules</TableHead>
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
                    ? "bg-muted/70 hover:bg-muted/80"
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
                      className="text-xs font-semibold text-foreground hover:underline text-left"
                    >
                      {entry.componentTitle}
                    </button>
                  </TableCell>
                )}

                <TableCell className="align-top py-2.5">
                  <div className="flex items-center gap-1.5">
                    <code
                      className={`text-xs font-mono font-bold ${
                        isSelected
                          ? "text-foreground underline decoration-2 underline-offset-4"
                          : "text-foreground"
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

                <TableCell className="align-top py-2.5 whitespace-normal">
                  {entry.aliases.length > 0 ? (
                    <code className="text-xs font-mono font-semibold text-muted-foreground break-all">
                      {entry.aliases.map((alias) => `.${alias}`).join(", ")}
                    </code>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>

                <TableCell className="align-top py-2.5">
                  <span className="text-xs font-bold text-foreground">
                    {entry.kind}
                  </span>
                </TableCell>

                <TableCell className="align-top py-2.5">
                  <code className="text-xs font-mono text-muted-foreground whitespace-normal break-all">
                    {entry.target}
                  </code>
                </TableCell>

                <TableCell className="align-top py-2.5 text-sm text-foreground whitespace-normal leading-relaxed">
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
                    className="text-xs font-mono font-semibold text-muted-foreground hover:text-foreground underline underline-offset-2"
                  >
                    {isExpanded
                      ? "Hide utilities"
                      : `${entry.utilityCount} ${entry.utilityCount === 1 ? "utility" : "utilities"}`}
                  </button>
                  {isExpanded && (
                    <div className="mt-1.5 rounded-md border bg-muted/40 p-2 font-mono text-xs text-muted-foreground break-all">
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
