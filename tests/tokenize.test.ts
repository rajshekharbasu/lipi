import { describe, expect, it } from "vitest";
import { splitDraft, splitEdges } from "@/lib/tokenize";

describe("tokenize", () => {
  it("strips trailing punctuation and keeps the word complete", () => {
    const draft = splitDraft("paunga,", 7);
    expect(draft.tokens).toHaveLength(1);
    expect(draft.tokens[0]).toMatchObject({
      raw: "paunga,",
      core: "paunga",
      lead: "",
      trail: ",",
      index: 0,
      id: "0:paunga,",
    });
    expect(draft.heldId).toBeNull();
  });

  it("keeps internal colons in times", () => {
    const draft = splitDraft("9:30am ", 7);
    expect(draft.tokens[0]?.core).toBe("9:30am");
    expect(draft.tokens[0]?.trail).toBe("");
  });

  it("keeps the rupee sign on the core", () => {
    const draft = splitDraft("₹500 ", 5);
    expect(draft.tokens[0]?.core).toBe("₹500");
    expect(draft.tokens[0]?.lead).toBe("");
  });

  it("keeps emoji as their own core", () => {
    const draft = splitDraft("ok 😀 ", 6);
    expect(draft.tokens.map((token) => token.core)).toEqual(["ok", "😀"]);
  });

  it("splits edge punctuation without eating the word", () => {
    expect(splitEdges("(hi)!")).toEqual({ lead: "(", core: "hi", trail: ")!" });
    const draft = splitDraft("(hi) ", 5);
    expect(draft.tokens[0]).toMatchObject({ lead: "(", core: "hi", trail: ")" });
  });

  it("holds the unfinished last word and preserves gaps", () => {
    const text = "main  kal";
    const draft = splitDraft(text, text.length);
    expect(draft.tokens.map((token) => token.core)).toEqual(["main", "kal"]);
    expect(draft.gaps).toEqual(["", "  "]);
    expect(draft.heldId).toBe("1:kal");
  });

  it("does not hold a word once a space follows it", () => {
    const draft = splitDraft("main kal ", 9);
    expect(draft.heldId).toBeNull();
    expect(draft.tail).toBe(" ");
  });

  it("holds the word that contains the caret", () => {
    const text = "main kal";
    const draft = splitDraft(text, 2);
    expect(draft.heldId).toBe("0:main");
    expect(draft.tokens.map((token) => token.core)).toEqual(["main", "kal"]);
  });

  it("lowercases the core and keeps original raw", () => {
    const draft = splitDraft("Nahi ", 5);
    expect(draft.tokens[0]?.core).toBe("nahi");
    expect(draft.tokens[0]?.raw).toBe("Nahi");
  });
});
