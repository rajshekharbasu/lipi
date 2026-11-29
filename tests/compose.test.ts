import { describe, expect, it } from "vitest";
import { composeDraft, matchesExpected, piece } from "@/lib/compose";
import { interpret } from "@/lib/fakeModel";
import { getScenarios } from "@/lib/scenario";
import { spokenLine } from "@/lib/spoken";
import { splitDraft } from "@/lib/tokenize";
import type { WordState } from "@/lib/types";

function settledDraft(input: string, scenarioId?: string) {
  const text = input.endsWith(" ") ? input : `${input} `;
  const split = splitDraft(text, text.length);
  const words = interpret(split.tokens, { scenarioId });
  const states: Record<string, WordState> = {};
  for (const word of words) states[word.token.id] = word;
  return { split, states, words };
}

describe("compose", () => {
  it("matches each scenario once staged guesses are corrected", () => {
    for (const scenario of getScenarios()) {
      const { split, states } = settledDraft(scenario.input, scenario.id);
      for (const word of Object.values(states)) {
        if (scenario.guessOverrides[word.token.core] !== undefined) {
          states[word.token.id] = { ...word, chosenIndex: 0, ambiguous: false, source: "user" };
        }
      }
      const native = composeDraft(split, states, "native", {});
      expect(matchesExpected(native, scenario.expectedNative), scenario.id).toBe(true);
    }
  });

  it("keeps punctuation on the native word", () => {
    const { states, words } = settledDraft("kahan?");
    const word = words[0];
    expect(word).toBeTruthy();
    if (!word) return;
    expect(piece(word, "native")).toBe("कहाँ?");
    expect(states[word.token.id]?.token.trail).toBe("?");
  });

  it("uses the canonical romanisation when the view is roman", () => {
    const { split, states } = settledDraft("nahi ");
    expect(composeDraft(split, states, "roman", {}).trim()).toBe("nahin");
  });

  it("leaves unknown words as typed", () => {
    const { split, states } = settledDraft("Hello xyzzy");
    const text = composeDraft(split, states, "native", {});
    expect(text).toContain("xyzzy");
    expect(text).not.toMatch(/[\u0900-\u097F]/u);
  });

  it("speaks 9:30am as the morning phrase inside the meeting scenario", () => {
    const scenario = getScenarios().find((item) => item.id === "meeting");
    if (!scenario) throw new Error("meeting");
    const { split, states, words } = settledDraft(scenario.input, scenario.id);
    for (const word of Object.values(states)) {
      if (word.token.core === "main") {
        states[word.token.id] = { ...word, chosenIndex: 0, ambiguous: false, source: "user" };
      }
    }
    const spoken = composeDraft(split, states, "spoken", scenario.spokenReplacements);
    expect(spoken).toContain("सुबह साढ़े नौ बजे");
    expect(spoken).not.toContain("9:30am");
    const line = spokenLine(words, split.gaps, "", scenario.spokenReplacements);
    expect(line).toContain("सुबह साढ़े नौ बजे");
  });

  it("speaks UPI and the amount in the upi scenario", () => {
    const scenario = getScenarios().find((item) => item.id === "upi");
    if (!scenario) throw new Error("upi");
    const { split, states } = settledDraft(scenario.input, scenario.id);
    const spoken = composeDraft(split, states, "spoken", scenario.spokenReplacements);
    expect(spoken).toContain("यूपीआई");
    expect(spoken).toContain("पाँच सौ रुपये");
    const native = composeDraft(split, states, "native", {});
    expect(matchesExpected(native, scenario.expectedNative)).toBe(true);
    expect(native).toContain("UPI");
  });
});
