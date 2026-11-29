import { expect, it } from "vitest";
import { segmentOf, segmentTokens } from "@/lib/segments";
import { splitDraft } from "@/lib/tokenize";

const sizes = (text: string) => segmentTokens(splitDraft(`${text} `, 9999).tokens).map((segment) => segment.length);

it("splits at sentence ends, including the danda", () => {
  expect(sizes("tum the kahan? hum sab wait kar rahe the. ok।")).toEqual([3, 6, 1]);
});

it("splits a long sentence at a comma once it has 5 words", () => {
  expect(sizes("main kal office nahi aa paunga, meeting 9:30am ko shift kar do")).toEqual([6, 6]);
});

it("forces a break every 10 words without punctuation", () => {
  expect(sizes(Array(23).fill("kal").join(" "))).toEqual([10, 10, 3]);
});

it("finds a token's segment and falls back to the last", () => {
  expect(segmentOf([[0, 1, 2], [3, 4]], 4)).toBe(1);
  expect(segmentOf([[0, 1, 2], [3, 4]], 9)).toBe(1);
});
