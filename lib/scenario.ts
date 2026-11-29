import rawScenarios from "@/data/scenarios.hi.json";
import type { Reading, Scenario } from "@/lib/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReading(value: unknown): value is Reading {
  if (!isRecord(value)) return false;
  const lang = value.lang;
  return (
    typeof value.render === "string" &&
    typeof value.gloss === "string" &&
    (lang === "hi" || lang === "en" || lang === "keep")
  );
}

function stringMap(value: unknown): Record<string, string> | null {
  if (!isRecord(value)) return null;
  const map: Record<string, string> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== "string") return null;
    map[key] = item;
  }
  return map;
}

function numberMap(value: unknown): Record<string, number> | null {
  if (!isRecord(value)) return null;
  const map: Record<string, number> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== "number") return null;
    map[key] = item;
  }
  return map;
}

function parseScenario(value: unknown): Scenario | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || typeof value.chip !== "string") return null;
  if (typeof value.contact !== "string" || typeof value.incoming !== "string") return null;
  if (typeof value.input !== "string" || typeof value.expectedNative !== "string") return null;
  const guessOverrides = numberMap(value.guessOverrides);
  const spokenReplacements = stringMap(value.spokenReplacements);
  if (!guessOverrides || !spokenReplacements) return null;
  let audio: Scenario["audio"];
  if (value.audio !== undefined) {
    if (!isRecord(value.audio)) return null;
    if (typeof value.audio.raw !== "string" || typeof value.audio.composed !== "string") return null;
    audio = { raw: value.audio.raw, composed: value.audio.composed };
  }
  return {
    id: value.id,
    chip: value.chip,
    contact: value.contact,
    incoming: value.incoming,
    input: value.input,
    guessOverrides,
    expectedNative: value.expectedNative,
    spokenReplacements,
    audio,
  };
}

function loadScenarios(input: unknown): Scenario[] {
  if (!Array.isArray(input)) throw new Error("scenarios.hi.json must be an array");
  const scenarios: Scenario[] = [];
  for (const item of input) {
    const scenario = parseScenario(item);
    if (!scenario) throw new Error("Invalid scenario entry");
    scenarios.push(scenario);
  }
  return scenarios;
}

const scenarios = loadScenarios(rawScenarios);

export function getScenarios(): Scenario[] {
  return scenarios;
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((scenario) => scenario.id === id);
}

export function defaultScenario(): Scenario {
  const meeting = getScenario("meeting");
  if (!meeting) throw new Error("Missing meeting scenario");
  return meeting;
}

/** Active while the draft is a non-empty prefix of the scenario input. */
export function scenarioStillActive(input: string, draft: string): boolean {
  return draft.length > 0 && input.startsWith(draft);
}

export { isReading };
