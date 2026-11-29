import type { LatencyMode, LipiParams, Variant } from "@/lib/types";

export const defaultParams: LipiParams = {
  variant: "a",
  research: false,
  intro: true,
  latency: "normal",
  fail: false,
  reset: false,
};

function variantOf(value: string | null): Variant {
  if (value === "b" || value === "c") return value;
  return "a";
}

function latencyOf(value: string | null): LatencyMode {
  if (value === "0" || value === "slow") return value;
  return "normal";
}

export function parseParams(search: string): LipiParams {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return {
    variant: variantOf(params.get("v")),
    research: params.get("research") === "1",
    intro: params.get("intro") !== "0",
    latency: latencyOf(params.get("latency")),
    fail: params.get("fail") === "1",
    reset: params.get("reset") === "1",
  };
}

export function audioEnabled(): boolean {
  return process.env.NEXT_PUBLIC_AUDIO === "1";
}
