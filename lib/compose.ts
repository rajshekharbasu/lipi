import { originalCore } from "@/lib/tokenize";
import type { DraftSplit, Reading, ViewMode, WordState } from "@/lib/types";

export function currentReading(word: WordState): Reading | null {
  if (word.status !== "settled") return null;
  if (word.chosenIndex === -1) {
    return { render: originalCore(word.token), lang: "keep", gloss: "kept as typed" };
  }
  const index = word.chosenIndex ?? word.guessIndex;
  return word.readings[index] ?? null;
}

export function piece(word: WordState, mode: "native" | "roman"): string {
  if (word.status === "pending" || word.status === "unknown" || word.status === "error") {
    return word.token.raw;
  }
  if (word.chosenIndex === -1) return word.token.raw;
  const reading = currentReading(word);
  if (!reading) return word.token.raw;
  if (mode === "roman") {
    const body = word.roman ?? word.token.core;
    return word.token.lead + body + word.token.trail;
  }
  return word.token.lead + reading.render + word.token.trail;
}

export function spokenPiece(word: WordState, replacements: Record<string, string>): string {
  const replacement = replacements[word.token.core];
  if (replacement && word.status === "settled") {
    return word.token.lead + replacement + word.token.trail;
  }
  return piece(word, "native");
}

export function composeDraft(
  split: DraftSplit,
  states: Record<string, WordState>,
  mode: ViewMode,
  replacements: Record<string, string>,
): string {
  let out = "";
  for (let i = 0; i < split.tokens.length; i += 1) {
    const token = split.tokens[i];
    if (!token) continue;
    const state = states[token.id];
    let body = token.raw;
    if (state && state.status !== "pending") {
      if (mode === "spoken") body = spokenPiece(state, replacements);
      else if (mode === "roman") body = piece(state, "roman");
      else body = piece(state, "native");
    }
    out += (split.gaps[i] ?? "") + body;
  }
  return out + split.tail;
}

export function normalizeSpace(value: string): string {
  return value.replace(/\s+/gu, " ").trim();
}

export function matchesExpected(composed: string, expected: string): boolean {
  return normalizeSpace(composed) === normalizeSpace(expected);
}

export function wordLabel(word: WordState): string {
  const typed = word.token.core;
  if (word.status === "pending") return `${typed}, converting`;
  if (word.status === "unknown") return `${typed}. This prototype knows about 150 everyday words. Press for details.`;
  if (word.status === "error") return `${typed}. Couldn't convert this word. Tap to retry.`;
  const reading = currentReading(word);
  const render = reading?.render ?? typed;
  const gloss = reading?.gloss ?? "";
  const amb = word.ambiguous ? " Could be read two ways." : "";
  return `${typed}, read as ${render}, ${gloss}.${amb} Press to choose.`;
}

export function hasSettled(states: Record<string, WordState>): boolean {
  return Object.values(states).some((word) => word.status === "settled");
}

export function ambiguousWords(states: Record<string, WordState>, ids: string[]): WordState[] {
  const found: WordState[] = [];
  for (const id of ids) {
    const word = states[id];
    if (word?.ambiguous) found.push(word);
  }
  return found;
}
