import type { Token } from "@/lib/types";

export const FULL_LIMIT = 14;
const MIN_CHUNK = 5;
const MAX_CHUNK = 10;
const END = /[.?!।]/u;
const SOFT = /[,;:]/u;

/** Groups token indices into segments. Sentences split at a comma or every 10 words when they run long. */
export function segmentTokens(tokens: Token[]): number[][] {
  const segments: number[][] = [];
  let current: number[] = [];
  const close = () => {
    if (current.length === 0) return;
    segments.push(current);
    current = [];
  };
  tokens.forEach((token, index) => {
    current.push(index);
    if (END.test(token.trail)) close();
    else if (current.length >= MAX_CHUNK) close();
    else if (current.length >= MIN_CHUNK && SOFT.test(token.trail)) close();
  });
  close();
  return segments;
}

export function segmentOf(segments: number[][], tokenIndex: number): number {
  const found = segments.findIndex((segment) => segment.includes(tokenIndex));
  return found === -1 ? Math.max(0, segments.length - 1) : found;
}
