"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { currentReading, wordLabel } from "@/lib/compose";
import { cx } from "@/lib/cx";
import { originalCore } from "@/lib/tokenize";
import type { WordState } from "@/lib/types";
import styles from "./ProseWord.module.css";

export function ProseWord({
  word,
  showAmbiguous,
  flash,
  onTap,
}: {
  word: WordState;
  showAmbiguous: boolean;
  flash: boolean;
  onTap: (id: string) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const reading = word.status === "settled" ? currentReading(word) : null;
  const body = word.chosenIndex === -1 ? originalCore(word.token) : (reading?.render ?? originalCore(word.token));
  const ambiguous = showAmbiguous && word.ambiguous;
  const renderKey = `${body}:${word.chosenIndex ?? "g"}`;

  return (
    <>
      {word.token.lead}
      <button
        type="button"
        className={cx(styles.word, ambiguous && styles.ambiguous, !reading && styles.raw)}
        data-word-id={word.token.id}
        aria-label={wordLabel(word)}
        onClick={() => onTap(word.token.id)}
      >
        <motion.span
          key={renderKey}
          className={styles.body}
          lang={reading ? "hi" : "hi-Latn"}
          initial={mounted && !reduced ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {body}
        </motion.span>
        {flash ? <span className={styles.ink} aria-hidden="true" /> : null}
      </button>
      {word.token.trail}
    </>
  );
}
