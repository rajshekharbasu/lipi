import type { DraftSplit, Token } from "@/lib/types";

function isEdgePunct(char: string): boolean {
  if (char === "₹") return false;
  return /^\p{P}$/u.test(char);
}

export function splitEdges(raw: string): { lead: string; core: string; trail: string } {
  let start = 0;
  let end = raw.length;
  while (start < end && isEdgePunct(raw.charAt(start))) start += 1;
  while (end > start && isEdgePunct(raw.charAt(end - 1))) end -= 1;
  return {
    lead: raw.slice(0, start),
    core: raw.slice(start, end).toLowerCase(),
    trail: raw.slice(end),
  };
}

export function originalCore(token: Token): string {
  return token.raw.slice(token.lead.length, token.raw.length - token.trail.length);
}

interface Span {
  start: number;
  end: number;
  raw: string;
}

function spansOf(text: string): Span[] {
  const spans: Span[] = [];
  const re = /\S+/g;
  let match: RegExpExecArray | null = re.exec(text);
  while (match) {
    spans.push({
      start: match.index,
      end: match.index + match[0].length,
      raw: match[0],
    });
    match = re.exec(text);
  }
  return spans;
}

function followedBySpace(text: string, end: number): boolean {
  return end < text.length && /\s/u.test(text.charAt(end));
}

export function splitDraft(text: string, caret: number): DraftSplit {
  const boundedCaret = Math.max(0, Math.min(caret, text.length));
  const tokens: Token[] = [];
  const gaps: string[] = [];
  const seen = new Map<string, number>();
  let cursor = 0;
  let index = 0;
  let heldId: string | null = null;
  let lastIncomplete: string | null = null;
  let caretIndex = -1;

  for (const span of spansOf(text)) {
    const edges = splitEdges(span.raw);
    if (edges.core.length === 0) continue;
    const occurrence = seen.get(edges.core) ?? 0;
    seen.set(edges.core, occurrence + 1);
    const token: Token = {
      id: `${edges.core}#${occurrence}`,
      index,
      raw: span.raw,
      core: edges.core,
      lead: edges.lead,
      trail: edges.trail,
    };
    gaps.push(text.slice(cursor, span.start));
    tokens.push(token);
    if (boundedCaret > span.start && boundedCaret < span.end) heldId = token.id;
    const complete = edges.trail.length > 0 || followedBySpace(text, span.end);
    if (!complete) lastIncomplete = token.id;
    if (span.start < boundedCaret) caretIndex = index;
    cursor = span.end;
    index += 1;
  }

  if (!heldId) heldId = lastIncomplete;
  return { tokens, gaps, tail: text.slice(cursor), heldId, caretIndex };
}

export function tokenById(split: DraftSplit, id: string): Token | null {
  for (const token of split.tokens) {
    if (token.id === id) return token;
  }
  return null;
}
