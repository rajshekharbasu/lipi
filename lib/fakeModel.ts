import rawLexicon from "@/data/lexicon.hi.json";
import { lookupMemory } from "@/lib/memory";
import { getScenario, isReading } from "@/lib/scenario";
import { originalCore } from "@/lib/tokenize";
import type { LatencyMode, LexiconEntry, MemoryMap, Token, WordState } from "@/lib/types";

interface LexiconFile {
  [headword: string]: LexiconEntry;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseEntry(value: unknown): LexiconEntry | null {
  if (!isRecord(value) || !Array.isArray(value.readings) || typeof value.guess !== "number") return null;
  const readings = [];
  for (const reading of value.readings) {
    if (!isReading(reading)) return null;
    readings.push(reading);
  }
  if (readings.length === 0) return null;
  const aliases = Array.isArray(value.aliases)
    ? value.aliases.filter((alias): alias is string => typeof alias === "string")
    : undefined;
  const roman = typeof value.roman === "string" ? value.roman : undefined;
  const flag = typeof value.flag === "boolean" ? value.flag : undefined;
  return { readings, guess: value.guess, roman, aliases, flag };
}

function loadLexicon(input: unknown): Map<string, LexiconEntry> {
  if (!isRecord(input)) throw new Error("lexicon.hi.json must be an object");
  const map = new Map<string, LexiconEntry>();
  for (const [head, value] of Object.entries(input)) {
    const entry = parseEntry(value);
    if (!entry) throw new Error(`Invalid lexicon entry: ${head}`);
    const keys = [head, ...(entry.aliases ?? [])];
    for (const key of keys) {
      if (map.has(key)) throw new Error(`Duplicate lexicon key: ${key}`);
      map.set(key, entry);
    }
  }
  return map;
}

const lexicon = loadLexicon(rawLexicon);

export function lexiconSize(): number {
  const heads = new Set<LexiconEntry>();
  for (const entry of lexicon.values()) heads.add(entry);
  return heads.size;
}

function passesThrough(core: string): boolean {
  if (/\d/u.test(core) || core.includes("₹")) return true;
  return /\p{Extended_Pictographic}/u.test(core);
}

export function pendingWord(token: Token): WordState {
  return {
    token,
    status: "pending",
    readings: [],
    guessIndex: 0,
    source: "model",
    ambiguous: false,
  };
}

export function errorWord(token: Token): WordState {
  return {
    token,
    status: "error",
    readings: [],
    guessIndex: 0,
    source: "model",
    ambiguous: false,
  };
}

export interface InterpretCtx {
  scenarioId?: string;
  memory?: MemoryMap;
}

export function interpret(tokens: Token[], ctx: InterpretCtx = {}): WordState[] {
  const scenario = ctx.scenarioId ? getScenario(ctx.scenarioId) : undefined;
  return tokens.map((token) => {
    const entry = lexicon.get(token.core);
    if (!entry) {
      if (passesThrough(token.core) || passesThrough(originalCore(token))) {
        const render = originalCore(token);
        return {
          token,
          status: "settled",
          readings: [{ render, lang: "keep", gloss: "kept as typed" }],
          guessIndex: 0,
          source: "model",
          ambiguous: false,
          roman: token.core,
        } satisfies WordState;
      }
      return {
        token,
        status: "unknown",
        readings: [],
        guessIndex: 0,
        source: "model",
        ambiguous: false,
      } satisfies WordState;
    }

    let guessIndex = entry.guess >= 0 && entry.guess < entry.readings.length ? entry.guess : 0;
    const override = scenario?.guessOverrides[token.core];
    if (override !== undefined && override >= 0 && override < entry.readings.length) {
      guessIndex = override;
    }

    const remembered = ctx.memory ? lookupMemory(ctx.memory, token.core) : null;
    let chosenIndex: number | undefined;
    let source: WordState["source"] = "model";
    if (remembered) {
      const inRange = remembered.index === -1 || (remembered.index >= 0 && remembered.index < entry.readings.length);
      if (inRange) {
        chosenIndex = remembered.index;
        source = "memory";
      }
    }

    return {
      token,
      status: "settled",
      readings: entry.readings,
      guessIndex,
      chosenIndex,
      source,
      ambiguous: entry.readings.length > 1 && chosenIndex === undefined && (scenario ? override !== undefined : entry.flag !== false),
      roman: entry.roman,
    } satisfies WordState;
  });
}

export interface ConvertCtx extends InterpretCtx {
  latency?: LatencyMode;
  fail?: boolean;
  random?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

let failCount = 0;

export function resetFailCounter(): void {
  failCount = 0;
}

export function delayFor(latency: LatencyMode, random: number): number {
  if (latency === "0") return 0;
  if (latency === "slow") return 1500 + random * 1000;
  return 250 + random * 450;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function convert(tokens: Token[], ctx: ConvertCtx = {}): Promise<WordState[]> {
  const random = ctx.random ?? Math.random;
  const sleep = ctx.sleep ?? defaultSleep;
  await sleep(delayFor(ctx.latency ?? "normal", random()));
  if (ctx.fail) {
    failCount += 1;
    if (failCount % 4 === 0) throw new Error("Couldn't convert this word.");
  }
  return interpret(tokens, ctx);
}

export type { LexiconFile };
