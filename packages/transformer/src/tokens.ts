import { createHash } from "node:crypto";

const MARKER_PATTERNS: RegExp[] = [
  /^group$/,
  /^group\/.+$/,
  /^peer$/,
  /^peer\/.+$/,
  /^@container$/,
  /^@container\/.+$/,
  /^cn-.+$/,
];

export interface SplitTokensResult {
  markerTokens: string[];
  utilityTokens: string[];
}

/**
 * Splits a Tailwind class string on whitespace while preserving bracketed
 * arbitrary expressions such as `[&_svg:not([class*='size-'])]:size-4`.
 */
export function tokenizeClassString(input: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let bracketDepth = 0;
  let parenDepth = 0;
  let quote: "'" | '"' | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (quote) {
      current += ch;
      if (ch === quote && input[i - 1] !== "\\") {
        quote = null;
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }

    if (ch === "[") {
      bracketDepth++;
      current += ch;
      continue;
    }
    if (ch === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += ch;
      continue;
    }
    if (ch === "(") {
      parenDepth++;
      current += ch;
      continue;
    }
    if (ch === ")") {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
      continue;
    }

    if (/\s/.test(ch) && bracketDepth === 0 && parenDepth === 0) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
      continue;
    }

    current += ch;
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Splits a utility into its variants and the utility itself, on the colons
 * outside brackets: "@md/field:*:data-[slot=a:b]:w-auto" ->
 * ["@md/field", "*", "data-[slot=a:b]", "w-auto"].
 */
export function splitVariants(token: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  for (const ch of token) {
    if (ch === "[" || ch === "(") depth++;
    if (ch === "]" || ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ":" && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts;
}

export function isMarkerToken(token: string): boolean {
  return MARKER_PATTERNS.some((pattern) => pattern.test(token));
}

export function normalizeUtilityToken(token: string): string {
  // Tailwind v4 requires brackets for value-matching data-* variants inside @apply
  // (e.g., `data-activation-direction=left:` -> `data-[activation-direction=left]:`).
  return token.replace(/(^|:)data-([a-zA-Z0-9_-]+)=([^\s:\[\]]+):/g, "$1data-[$2=$3]:");
}

export function splitMarkerAndUtilityTokens(classString: string): SplitTokensResult {
  const allTokens = tokenizeClassString(classString);
  const markerTokens: string[] = [];
  const utilityTokens: string[] = [];

  for (const token of allTokens) {
    if (isMarkerToken(token)) {
      markerTokens.push(token);
    } else {
      utilityTokens.push(normalizeUtilityToken(token));
    }
  }

  return { markerTokens, utilityTokens };
}

export function sha256(value: string): string {
  return createHash("sha256").update(value.trim()).digest("hex");
}
