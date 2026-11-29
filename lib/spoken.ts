import { spokenPiece } from "@/lib/compose";
import type { WordState } from "@/lib/types";

/** Spoken line for the collapsed view. Outside a scenario, replacements is empty and this matches native. */
export function spokenLine(words: WordState[], gaps: string[], tail: string, replacements: Record<string, string>): string {
  let out = "";
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    if (!word) continue;
    out += (gaps[i] ?? "") + spokenPiece(word, replacements);
  }
  return out + tail;
}
