import { useMemo, useState } from "react";
import { Button } from "../../../../registry/ui/button";
import { useShikiLines } from "../hooks/use-shiki-lines";

interface DiffRow {
  leftNum: number | null;
  rightNum: number | null;
  leftText: string;
  rightText: string;
  kind: "equal" | "modified" | "removed" | "added";
}

interface RawOp {
  type: "equal" | "removed" | "added";
  leftNum?: number;
  rightNum?: number;
  text: string;
}

function computeSideBySideRows(leftSource: string, rightSource: string): DiffRow[] {
  const left = leftSource.replace(/\r\n/g, "\n").split("\n");
  const right = rightSource.replace(/\r\n/g, "\n").split("\n");
  const n = left.length;
  const m = right.length;

  // Compute LCS table
  const dp: Int32Array[] = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    const row = dp[i];
    const nextRow = dp[i + 1];
    for (let j = m - 1; j >= 0; j--) {
      if (left[i] === right[j]) {
        row[j] = nextRow[j + 1] + 1;
      } else {
        row[j] = nextRow[j] >= row[j + 1] ? nextRow[j] : row[j + 1];
      }
    }
  }

  // Backtrack into raw edit ops
  const ops: RawOp[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (left[i] === right[j]) {
      ops.push({ type: "equal", leftNum: i + 1, rightNum: j + 1, text: left[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: "removed", leftNum: i + 1, text: left[i] });
      i++;
    } else {
      ops.push({ type: "added", rightNum: j + 1, text: right[j] });
      j++;
    }
  }
  while (i < n) {
    ops.push({ type: "removed", leftNum: i + 1, text: left[i] });
    i++;
  }
  while (j < m) {
    ops.push({ type: "added", rightNum: j + 1, text: right[j] });
    j++;
  }

  // Pair contiguous removed + added blocks onto aligned side-by-side rows
  const rows: DiffRow[] = [];
  let k = 0;
  while (k < ops.length) {
    if (ops[k].type === "equal") {
      rows.push({
        leftNum: ops[k].leftNum ?? null,
        rightNum: ops[k].rightNum ?? null,
        leftText: ops[k].text,
        rightText: ops[k].text,
        kind: "equal",
      });
      k++;
      continue;
    }

    const removed: RawOp[] = [];
    const added: RawOp[] = [];
    while (k < ops.length && ops[k].type !== "equal") {
      if (ops[k].type === "removed") {
        removed.push(ops[k]);
      } else {
        added.push(ops[k]);
      }
      k++;
    }

    const pairCount = Math.max(removed.length, added.length);
    for (let p = 0; p < pairCount; p++) {
      const l = removed[p];
      const r = added[p];
      if (l && r) {
        rows.push({
          leftNum: l.leftNum ?? null,
          rightNum: r.rightNum ?? null,
          leftText: l.text,
          rightText: r.text,
          kind: "modified",
        });
      } else if (l) {
        rows.push({
          leftNum: l.leftNum ?? null,
          rightNum: null,
          leftText: l.text,
          rightText: "",
          kind: "removed",
        });
      } else if (r) {
        rows.push({
          leftNum: null,
          rightNum: r.rightNum ?? null,
          leftText: "",
          rightText: r.text,
          kind: "added",
        });
      }
    }
  }

  return rows;
}

function filterWithContext(
  rows: DiffRow[],
  contextLines: number
): Array<DiffRow | { separator: true; skipped: number }> {
  const keep = new Uint8Array(rows.length);
  for (let idx = 0; idx < rows.length; idx++) {
    if (rows[idx].kind !== "equal") {
      const start = Math.max(0, idx - contextLines);
      const end = Math.min(rows.length - 1, idx + contextLines);
      for (let c = start; c <= end; c++) {
        keep[c] = 1;
      }
    }
  }

  const out: Array<DiffRow | { separator: true; skipped: number }> = [];
  let idx = 0;
  while (idx < rows.length) {
    if (keep[idx]) {
      out.push(rows[idx]);
      idx++;
    } else {
      let skipped = 0;
      while (idx < rows.length && !keep[idx]) {
        skipped++;
        idx++;
      }
      out.push({ separator: true, skipped });
    }
  }
  return out;
}

interface SideBySideDiffProps {
  componentName: string;
  upstreamCode: string;
  tidyCode: string;
  highlightedClass?: string | null;
}

const TCN_TOKEN_RE = /(\btcn-[a-z0-9-]+\b)/g;

function renderTidyLine(text: string, highlightedClass: string | null) {
  if (!text.includes("tcn-")) {
    return text;
  }

  const parts = text.split(TCN_TOKEN_RE);
  return parts.map((part, idx) => {
    if (!part.startsWith("tcn-")) {
      return part;
    }
    const isFocused = highlightedClass === part;
    return (
      <strong
        key={idx}
        className={
          isFocused
            ? "font-bold underline decoration-2 underline-offset-2 text-foreground"
            : "font-bold text-foreground"
        }
      >
        {part}
      </strong>
    );
  });
}

export function SideBySideDiff({
  componentName,
  upstreamCode,
  tidyCode,
  highlightedClass = null,
}: SideBySideDiffProps) {
  const [changesOnly, setChangesOnly] = useState(false);
  const leftHighlighted = useShikiLines(upstreamCode, "tsx");
  const rightHighlighted = useShikiLines(tidyCode, "tsx");

  const rows = useMemo(
    () => computeSideBySideRows(upstreamCode, tidyCode),
    [upstreamCode, tidyCode]
  );

  const changedRowCount = useMemo(
    () => rows.filter((r) => r.kind !== "equal").length,
    [rows]
  );

  const displayItems = useMemo(
    () => (changesOnly ? filterWithContext(rows, 2) : rows),
    [rows, changesOnly]
  );

  const upstreamChars = upstreamCode.length;
  const tidyChars = tidyCode.length;
  const savedChars = Math.max(0, upstreamChars - tidyChars);
  const savedPct = upstreamChars > 0 ? Math.round((savedChars / upstreamChars) * 100) : 0;

  return (
    <div className="rounded-lg border overflow-hidden bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">
            {changedRowCount} changed {changedRowCount === 1 ? "row" : "rows"}
          </span>
          <span>·</span>
          <span className="font-mono">
            {upstreamChars.toLocaleString()} → {tidyChars.toLocaleString()} chars
          </span>
          {savedPct > 0 && (
            <>
              <span>·</span>
              <span className="font-bold text-foreground">-{savedPct}% JSX size</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant={!changesOnly ? "default" : "outline"}
            onClick={() => setChangesOnly(false)}
          >
            All Lines
          </Button>
          <Button
            size="xs"
            variant={changesOnly ? "default" : "outline"}
            onClick={() => setChangesOnly(true)}
          >
            Changes Only
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b bg-muted/20 text-xs font-semibold text-muted-foreground">
        <div className="px-3 py-1.5 border-r flex items-center justify-between">
          <span>Upstream Base UI ({componentName}.tsx)</span>
          <span className="font-normal text-red-600 dark:text-red-400">Removed utilities</span>
        </div>
        <div className="px-3 py-1.5 flex items-center justify-between">
          <span>TidyCN (registry/ui/{componentName}.tsx)</span>
          <span className="font-normal text-emerald-600 dark:text-emerald-400">Concise .tcn-* classes</span>
        </div>
      </div>

      <div className="max-h-[560px] overflow-auto font-mono text-xs leading-5">
        {changedRowCount === 0 && changesOnly ? (
          <div className="p-6 text-center text-muted-foreground font-sans text-sm">
            No JSX className changes in this component (upstream wrapper has no inline utility
            strings).
          </div>
        ) : (
          <div className="min-w-[820px]">
            {displayItems.map((item, idx) => {
              if ("separator" in item) {
                return (
                  <div
                    key={`sep-${idx}`}
                    className="border-y bg-muted/40 px-3 py-1 text-center text-xs text-muted-foreground font-sans"
                  >
                    ⋯ {item.skipped} unchanged {item.skipped === 1 ? "line" : "lines"} hidden ⋯
                  </div>
                );
              }

              const isRowHighlighted =
                Boolean(highlightedClass) &&
                item.rightText.includes(highlightedClass!);

              const leftBg =
                item.kind === "removed" || item.kind === "modified"
                  ? "bg-red-500/8"
                  : "";
              const rightBg = isRowHighlighted
                ? "bg-amber-500/15 ring-1 ring-inset ring-amber-500/40"
                : item.kind === "added" || item.kind === "modified"
                  ? "bg-emerald-500/8"
                  : "";

              const leftContent =
                item.leftNum !== null && leftHighlighted?.[item.leftNum - 1]
                  ? leftHighlighted[item.leftNum - 1]
                  : item.leftText;

              const rightContent =
                item.rightNum !== null && rightHighlighted?.[item.rightNum - 1]
                  ? rightHighlighted[item.rightNum - 1]
                  : renderTidyLine(item.rightText, highlightedClass);

              return (
                <div key={idx} className="grid grid-cols-2 border-b border-border/30 last:border-b-0">
                  <div className={`flex border-r border-border/60 min-w-0 ${leftBg}`}>
                    <span className="w-9 shrink-0 select-none px-2 text-right text-xs text-muted-foreground/70 border-r border-border/40">
                      {item.leftNum ?? ""}
                    </span>
                    <span className="w-4 shrink-0 select-none text-center text-red-600 dark:text-red-400">
                      {item.kind === "removed" || item.kind === "modified" ? "−" : ""}
                    </span>
                    <pre className="flex-1 whitespace-pre-wrap break-all pr-2 py-0.5">
                      {leftContent}
                    </pre>
                  </div>

                  <div className={`flex min-w-0 ${rightBg}`}>
                    <span className="w-9 shrink-0 select-none px-2 text-right text-xs text-muted-foreground/70 border-r border-border/40">
                      {item.rightNum ?? ""}
                    </span>
                    <span className="w-4 shrink-0 select-none text-center text-emerald-600 dark:text-emerald-400">
                      {item.kind === "added" || item.kind === "modified" ? "+" : ""}
                    </span>
                    <pre
                      className={`flex-1 whitespace-pre-wrap break-all pr-2 py-0.5 ${
                        isRowHighlighted ? "font-semibold" : ""
                      }`}
                    >
                      {rightContent}
                    </pre>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
