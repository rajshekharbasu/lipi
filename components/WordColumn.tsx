"use client";

import { Button } from "@ui-sdk/react/button";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { piece, wordLabel } from "@/lib/compose";
import { copy } from "@/lib/copy";
import type { ViewMode, WordState } from "@/lib/types";
import { CoachMark } from "./CoachMark";
import styles from "./WordColumn.module.css";

interface WordColumnProps {
  word: WordState;
  view: Extract<ViewMode, "native" | "roman">;
  showAmbiguous: boolean;
  flash: boolean;
  coached: boolean;
  onOpen: (id: string, anchor: HTMLElement) => void;
  onRetry: (id: string) => void;
  onDismissCoach: () => void;
}

export function WordColumn({
  word,
  view,
  showAmbiguous,
  flash,
  coached,
  onOpen,
  onRetry,
  onDismissCoach,
}: WordColumnProps) {
  const reduced = useReducedMotion() ?? false;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hold = useRef<number | null>(null);
  const [tip, setTip] = useState(false);
  const bottom = word.status === "settled" ? piece(word, view === "roman" ? "roman" : "native") : "";
  const lang = view === "roman" ? "hi-Latn" : "hi";
  const ambiguous = showAmbiguous && word.ambiguous;
  const renderKey = `${bottom}:${word.chosenIndex ?? "g"}${word.guessIndex}`;

  function clearHold() {
    if (hold.current !== null) {
      window.clearTimeout(hold.current);
      hold.current = null;
    }
  }

  function press() {
    if (word.status === "error") {
      onRetry(word.token.id);
      return;
    }
    if (word.status === "unknown") {
      setTip((open) => !open);
      return;
    }
    const anchor = buttonRef.current;
    if (anchor) onOpen(word.token.id, anchor);
  }

  if (word.status === "pending") {
    return (
      <div className={styles.col} data-status="pending">
        <span className={styles.roman}>{word.token.raw}</span>
        <span className={styles.slot} aria-hidden="true">
          <span className={styles.pending} />
        </span>
      </div>
    );
  }

  const typingOnly = word.status !== "settled";

  return (
    <div className={`${styles.col} ${coached ? styles.coached : ""}`}>
      {coached ? <CoachMark text={copy.coach1} onDismiss={onDismissCoach} /> : null}
      <Button
        ref={buttonRef}
        className={`${styles.hit} ${ambiguous ? styles.ambiguous : ""} ${flash ? styles.flash : ""} ${word.status === "unknown" ? styles.unknown : ""}`}
        aria-label={wordLabel(word)}
        onClick={press}
        onPointerDown={() => {
          if (word.status !== "unknown") return;
          clearHold();
          hold.current = window.setTimeout(() => setTip(true), 450);
        }}
        onPointerUp={clearHold}
        onPointerLeave={clearHold}
      >
        <span className={styles.roman}>{word.token.raw}</span>
        <span className={styles.slot}>
          {word.status === "error" ? <span className={styles.warn}>!</span> : null}
          {typingOnly ? null : (
            <>
              {reduced ? null : (
                <motion.span
                  key={`line-${renderKey}`}
                  className={styles.threshold}
                  aria-hidden="true"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.48, ease: [0.2, 0.7, 0.2, 1] }}
                />
              )}
              <motion.span
                key={renderKey}
                className={styles.native}
                lang={lang}
                initial={reduced ? { opacity: 0 } : { opacity: 0, transform: "translateY(8px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                transition={{ duration: reduced ? 0.12 : 0.22, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {bottom}
              </motion.span>
            </>
          )}
          {ambiguous ? <span className={styles.dots} aria-hidden="true" /> : null}
          {flash ? <span className={styles.ink} aria-hidden="true" /> : null}
        </span>
      </Button>
      {tip ? <span className={styles.tip}>{copy.unknownTip}</span> : null}
    </div>
  );
}
