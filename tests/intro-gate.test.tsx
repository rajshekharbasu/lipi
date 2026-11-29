/**
 * @vitest-environment jsdom
 */
import { createAgent } from "@ui-sdk/react/agent";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { IntroGate } from "@/components/IntroGate";

beforeAll(() => {
  HTMLElement.prototype.showPopover = function showPopover() {};
  HTMLElement.prototype.hidePopover = function hidePopover() {};
  Element.prototype.getAnimations = () => [];
  Element.prototype.scrollIntoView = function scrollIntoView() {};
  Element.prototype.checkVisibility = () => true;
  document.elementFromPoint = () => null;
  document.elementsFromPoint = () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
});

test("an agent can leave the explanation for the chat", async () => {
  const agent = createAgent();
  const onShow = vi.fn();
  const onSkip = vi.fn();
  render(<IntroGate onShow={onShow} onSkip={onSkip} />);

  const components = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
  for (const entry of components) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy();
  }
  const labels = components.map((entry) => entry.label);
  expect(labels).toContain("Show me");
  expect(labels).toContain("Skip");

  const shown = await agent.act({ steps: [{ ref: "Show me", action: "press" }] });
  expect(shown.ok, shown.error?.message).toBe(true);
  expect(onShow).toHaveBeenCalledOnce();

  const skipped = await agent.act({ steps: [{ ref: "Skip", action: "press" }] });
  expect(skipped.ok, skipped.error?.message).toBe(true);
  expect(onSkip).toHaveBeenCalledOnce();
});
