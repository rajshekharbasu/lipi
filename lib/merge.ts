import type { WordState } from "@/lib/types";

export interface MergeResult {
  states: Record<string, WordState>;
  rememberedCores: string[];
  lastSettled: WordState | null;
}

export function mergeConverted(
  states: Record<string, WordState>,
  results: WordState[],
  validIds: Set<string>,
): MergeResult {
  const next = { ...states };
  const rememberedCores: string[] = [];
  let lastSettled: WordState | null = null;
  for (const word of results) {
    const current = next[word.token.id];
    if (!validIds.has(word.token.id)) continue;
    if (!current || current.status !== "pending") continue;
    next[word.token.id] = { ...word, token: current.token };
    if (word.source === "memory") rememberedCores.push(word.token.core);
    if (word.status === "settled") lastSettled = word;
  }
  return { states: next, rememberedCores, lastSettled };
}
