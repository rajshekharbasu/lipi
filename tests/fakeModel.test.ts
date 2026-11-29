import { describe, expect, it, beforeEach } from "vitest";
import { convert, delayFor, interpret, resetFailCounter } from "@/lib/fakeModel";
import type { MemoryMap, Token } from "@/lib/types";
import { splitDraft } from "@/lib/tokenize";

function word(raw: string, index = 0): Token {
  const text = `${raw} `;
  const draft = splitDraft(text, text.length);
  const token = draft.tokens[index] ?? draft.tokens[0];
  if (!token) throw new Error(`no token for ${raw}`);
  return { ...token, index, id: `${index}:${token.raw}` };
}

function flaggedCores(text: string, scenarioId?: string) {
  return interpret(splitDraft(`${text} `, 9999).tokens, { scenarioId })
    .filter((word) => word.ambiguous)
    .map((word) => word.token.core);
}

const instant = {
  latency: "0" as const,
  sleep: async () => {},
  random: () => 0,
};

describe("fakeModel", () => {
  beforeEach(() => {
    resetFailCounter();
  });

  it("converts a known word and an alias", async () => {
    const [nahi] = await convert([word("nhi")], instant);
    expect(nahi?.status).toBe("settled");
    expect(nahi?.readings[0]?.render).toBe("नहीं");
    expect(nahi?.roman).toBe("nahin");
  });

  it("does not invent a rendering for unknown words", async () => {
    const [mystery] = await convert([word("xyzzy")], instant);
    expect(mystery?.status).toBe("unknown");
    expect(mystery?.readings).toEqual([]);
  });

  it("passes digits, rupees, and emoji through unchanged", async () => {
    const words = await convert([word("9:30am"), word("₹500"), word("😀")], instant);
    expect(words.map((item) => item.readings[0]?.render)).toEqual(["9:30am", "₹500", "😀"]);
    expect(words.every((item) => item.readings[0]?.lang === "keep")).toBe(true);
  });

  it("applies a scenario override as the guess", async () => {
    const [main] = await convert([word("main")], { ...instant, scenarioId: "meeting" });
    expect(main?.guessIndex).toBe(1);
    expect(main?.readings[main.guessIndex]?.render).toBe("मेन");
    expect(main?.ambiguous).toBe(true);
    expect(main?.source).toBe("model");
  });

  it("lets memory beat the scenario override", async () => {
    const memory: MemoryMap = { main: { index: 0, count: 2, lastUsed: 1 } };
    const [main] = await convert([word("main")], { ...instant, scenarioId: "meeting", memory });
    expect(main?.guessIndex).toBe(1);
    expect(main?.chosenIndex).toBe(0);
    expect(main?.source).toBe("memory");
    expect(main?.ambiguous).toBe(false);
  });

  it("uses the slow and instant latency ranges", () => {
    expect(delayFor("0", 0.9)).toBe(0);
    expect(delayFor("normal", 0)).toBe(250);
    expect(delayFor("normal", 1)).toBe(700);
    expect(delayFor("slow", 0)).toBe(1500);
    expect(delayFor("slow", 1)).toBe(2500);
  });

  it("waits before resolving", async () => {
    const waits: number[] = [];
    await convert([word("kal")], {
      latency: "slow",
      random: () => 0,
      sleep: async (ms) => {
        waits.push(ms);
      },
    });
    expect(waits).toEqual([1500]);
  });

  it("rejects every 4th call when fail is on", async () => {
    const ctx = { ...instant, fail: true };
    await convert([word("kal")], ctx);
    await convert([word("kal")], ctx);
    await convert([word("kal")], ctx);
    await expect(convert([word("kal")], ctx)).rejects.toThrow(/convert/i);
  });

  it("flags only the overridden word inside a scenario", () => {
    expect(flaggedCores("main kal office nahi aa paunga, meeting 9:30am ko shift kar do", "meeting")).toEqual(["main"]);
  });

  it("keeps a correct scenario quiet", () => {
    expect(flaggedCores("office aaj band hai, kal milte hain", "closed")).toEqual([]);
    expect(flaggedCores("bhai mera UPI kaam nahi kar raha, ₹500 bhej de", "upi")).toEqual([]);
  });

  it("flags both overridden occurrences", () => {
    expect(flaggedCores("tum the kahan? hum sab wait kar rahe the", "where")).toEqual(["the", "the"]);
  });

  it("outside scenarios, respects flag:false", () => {
    expect(flaggedCores("the kar")).toEqual(["the"]);
  });

  it("drops nothing from interpret when tokens are independent", () => {
    const states = interpret([word("main", 0), word("kal", 1)], { scenarioId: "meeting" });
    expect(states[0]?.token.core).toBe("main");
    expect(states[1]?.readings[0]?.render).toBe("कल");
  });
});
