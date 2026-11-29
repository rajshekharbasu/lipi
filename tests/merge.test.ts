import { expect, it } from "vitest";
import { mergeConverted } from "@/lib/merge";
import type { Token, WordState } from "@/lib/types";

function token(id: string): Token {
  const core = id.split("#")[0] ?? id;
  return { id, index: 0, raw: core, core, lead: "", trail: "" };
}

function word(id: string, status: WordState["status"], source: WordState["source"] = "model"): WordState {
  return {
    token: token(id),
    status,
    readings: [{ render: "मैं", lang: "hi", gloss: "I" }],
    guessIndex: 0,
    source,
    ambiguous: false,
  };
}

it("applies a result that is still pending", () => {
  const pending = word("main#0", "pending");
  const settled = { ...word("main#0", "settled"), source: "model" as const };
  const merged = mergeConverted({ "main#0": pending }, [settled], new Set(["main#0"]));
  expect(merged.states["main#0"]?.status).toBe("settled");
  expect(merged.lastSettled?.token.id).toBe("main#0");
});

it("ignores a result after the user has chosen", () => {
  const chosen = { ...word("main#0", "settled", "user"), chosenIndex: 0 };
  const late = word("main#0", "settled");
  const merged = mergeConverted({ "main#0": chosen }, [late], new Set(["main#0"]));
  expect(merged.states["main#0"]?.source).toBe("user");
  expect(merged.lastSettled).toBeNull();
});

it("ignores a result for a word that left the draft", () => {
  const pending = word("kal#0", "pending");
  const merged = mergeConverted({ "kal#0": pending }, [word("kal#0", "settled")], new Set());
  expect(merged.states["kal#0"]?.status).toBe("pending");
});

it("keeps the first result when a second arrives for the same token", () => {
  const pending = word("main#0", "pending");
  const first = { ...word("main#0", "settled"), roman: "first" };
  const afterFirst = mergeConverted({ "main#0": pending }, [first], new Set(["main#0"]));
  const second = { ...word("main#0", "settled"), roman: "second" };
  const afterSecond = mergeConverted(afterFirst.states, [second], new Set(["main#0"]));
  expect(afterSecond.states["main#0"]?.roman).toBe("first");

  const reversed = mergeConverted(afterFirst.states, [first], new Set(["main#0"]));
  expect(reversed.states["main#0"]?.roman).toBe("first");
});
