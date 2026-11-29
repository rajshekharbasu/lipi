export type ReadingLang = "hi" | "en" | "keep";
export type ViewMode = "native" | "roman" | "spoken";
export type Variant = "a" | "b" | "c";

export interface Token {
  id: string;
  index: number;
  raw: string;
  core: string;
  lead: string;
  trail: string;
}

export interface Reading {
  render: string;
  lang: ReadingLang;
  gloss: string;
}

export type WordStatus = "pending" | "settled" | "unknown" | "error";
export type WordSource = "model" | "user" | "memory";

export interface WordState {
  token: Token;
  status: WordStatus;
  readings: Reading[];
  guessIndex: number;
  chosenIndex?: number;
  source: WordSource;
  ambiguous: boolean;
  roman?: string;
}

export interface LexiconEntry {
  readings: Reading[];
  guess: number;
  roman?: string;
  aliases?: string[];
  /** false = several readings, but rarely misread in chat. Don't underline it outside scenarios. */
  flag?: boolean;
}

export interface Scenario {
  id: string;
  chip: string;
  contact: string;
  incoming: string;
  input: string;
  guessOverrides: Record<string, number>;
  expectedNative: string;
  spokenReplacements: Record<string, string>;
  audio?: { raw: string; composed: string };
}

export interface MemoryEntry {
  index: number;
  count: number;
  lastUsed: number;
}

export type MemoryMap = Record<string, MemoryEntry>;

export type LatencyMode = "normal" | "0" | "slow";

export interface LipiParams {
  variant: Variant;
  research: boolean;
  intro: boolean;
  latency: LatencyMode;
  fail: boolean;
  reset: boolean;
}

export interface DraftSplit {
  tokens: Token[];
  gaps: string[];
  tail: string;
  /** Word the caret is inside, or the unfinished last word. Not converted until a pause. */
  heldId: string | null;
  /** Index of the token containing or just before the caret. -1 if none. */
  caretIndex: number;
}

export interface ChatBubble {
  id: string;
  from: "them" | "me";
  text: string;
  words?: WordState[];
  gaps?: string[];
  view?: ViewMode;
  edited?: boolean;
  fixable?: boolean;
  replacements?: Record<string, string>;
}
