/**
 * @vitest-environment jsdom
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { splitDraft } from "@/lib/tokenize";
import { useLipi } from "@/lib/useLipi";

beforeEach(() => {
  window.history.replaceState(null, "", "/?intro=0&latency=0&reset=1");
  window.matchMedia = ((query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })) as unknown as typeof window.matchMedia;
});

it("converts the held word on send", () => {
  const { result } = renderHook(() => useLipi());
  act(() => result.current.applyText("kar do", 6));
  act(() => result.current.send());
  expect(result.current.messages.at(-1)?.text).toBe("कर दो");
});

const LONG =
  "yaar main kal office nahi aa paunga, meeting 9:30am ko shift kar do. tum the kahan? hum sab wait kar rahe the. ";

it("folds finished sentences in long drafts", () => {
  const { result } = renderHook(() => useLipi());
  act(() => result.current.applyText(LONG, LONG.length));
  expect(result.current.segmented).toBe(true);
  expect(result.current.activeSegment).toBe(result.current.segments.length - 1);
});

it("returns to the caret's segment when typing resumes", () => {
  const { result } = renderHook(() => useLipi());
  act(() => result.current.applyText(LONG, LONG.length));
  const firstId = splitDraft(LONG, LONG.length).tokens[0]!.id;
  act(() => result.current.expandWord(firstId));
  expect(result.current.activeSegment).toBe(0);
  act(() => result.current.applyText(`${LONG}ok `, LONG.length + 3));
  expect(result.current.activeSegment).toBe(result.current.segments.length - 1);
});
