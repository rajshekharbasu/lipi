"use client";

import { Button } from "@ui-sdk/react/button";
import { useRef, useState } from "react";
import { copy } from "@/lib/copy";
import styles from "./ListenButton.module.css";

interface ListenButtonProps {
  enabled: boolean;
  reason: string;
  compare: boolean;
  rawSrc?: string;
  composedSrc?: string;
}

function playClip(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(src);
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error("audio"));
    void audio.play().catch(reject);
  });
}

export function ListenButton({ enabled, reason, compare, rawSrc, composedSrc }: ListenButtonProps) {
  const [busy, setBusy] = useState(false);
  const hold = useRef<number | null>(null);
  const held = useRef(false);

  async function run(rawThenComposed: boolean) {
    if (!enabled || busy || !composedSrc) return;
    setBusy(true);
    try {
      if (rawThenComposed && rawSrc) await playClip(rawSrc);
      await playClip(composedSrc);
    } catch {
      setBusy(false);
      return;
    }
    setBusy(false);
  }

  return (
    <span className={styles.wrap} title={enabled ? undefined : reason}>
      <Button
        className={styles.button}
        aria-label={copy.listen}
        disabled={!enabled || busy}
        onClick={() => {
          if (held.current) {
            held.current = false;
            return;
          }
          void run(compare);
        }}
        onPointerDown={() => {
          held.current = false;
          if (hold.current !== null) window.clearTimeout(hold.current);
          hold.current = window.setTimeout(() => {
            held.current = true;
            void run(true);
          }, 500);
        }}
        onPointerUp={() => {
          if (hold.current !== null) window.clearTimeout(hold.current);
        }}
        onPointerLeave={() => {
          if (hold.current !== null) window.clearTimeout(hold.current);
        }}
      >
        ▶
      </Button>
    </span>
  );
}
