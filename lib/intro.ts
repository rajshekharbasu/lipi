/** Per-character wait so a full string lands near totalMs, with a little variation. */
export function characterDelay(
  char: string,
  length: number,
  totalMs: number,
  random: () => number,
): number {
  if (length <= 0) return 0;
  const base = totalMs / length;
  const jitter = 0.75 + random() * 0.5;
  const pause = char === " " ? 1.35 : 1;
  return base * jitter * pause;
}

export const INTRO_MS = 4000;
export const CHIP_MS = 1500;

export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(done, ms);
    function done() {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }
    function onAbort() {
      clearTimeout(timer);
      resolve();
    }
    if (signal?.aborted) {
      clearTimeout(timer);
      resolve();
      return;
    }
    signal?.addEventListener("abort", onAbort);
  });
}
