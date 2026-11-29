import { expect, it } from "vitest";
import { caseStudy } from "@/app/case-study/content";
import { CASE_STUDY_READY } from "@/lib/flags";

const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? value.startsWith("/")
      ? []
      : [value]
    : Array.isArray(value)
      ? value.flatMap(strings)
      : value && typeof value === "object"
        ? Object.values(value).flatMap(strings)
        : [];

it("has no placeholders once published", () => {
  if (!CASE_STUDY_READY) return;
  expect(strings(caseStudy).join(" ")).not.toMatch(/TODO|\[HUMAN\]/);
});

it("stays near the 600-word budget", () => {
  const words = strings(caseStudy).join(" ").split(/\s+/).filter(Boolean).length;
  expect(words).toBeLessThan(650);
});
