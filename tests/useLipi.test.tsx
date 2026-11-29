/**
 * @vitest-environment jsdom
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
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
