import { useEffect, useState, type ReactNode } from "react";
import { highlightCode } from "../lib/highlighter";

const highlightCache = new Map<string, ReactNode[]>();

export function useShikiLines(code: string, language: string): ReactNode[] | null {
  const normalized = code.replace(/\r\n/g, "\n");
  const cacheKey = `${language}\0${normalized}`;

  const [lines, setLines] = useState<ReactNode[] | null>(
    () => highlightCache.get(cacheKey) ?? null
  );

  useEffect(() => {
    const cached = highlightCache.get(cacheKey);
    if (cached) {
      setLines(cached);
      return;
    }

    let cancelled = false;
    highlightCode(normalized, language)
      .then((result) => {
        if (cancelled || !result) return;
        highlightCache.set(cacheKey, result);
        setLines(result);
      })
      .catch(() => {
        if (!cancelled) setLines(null);
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, normalized, language]);

  return lines;
}
