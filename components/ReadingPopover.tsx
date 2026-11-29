"use client";

import {
  Listbox,
  ListboxItem,
  ListboxItemIndicator,
} from "@ui-sdk/react/listbox";
import { copy } from "@/lib/copy";
import type { ReadingLang, WordState } from "@/lib/types";
import { Sheet } from "./Sheet";
import styles from "./ReadingPopover.module.css";

function langLabel(lang: ReadingLang): string {
  if (lang === "hi") return "Hindi";
  if (lang === "en") return "English";
  return "As typed";
}

function selectedValue(word: WordState): string {
  if (word.chosenIndex === -1) return "keep";
  return String(word.chosenIndex ?? word.guessIndex);
}

export function ReadingPopover({
  word,
  onClose,
  onPick,
}: {
  word: WordState;
  onClose: () => void;
  onPick: (index: number) => void;
}) {
  return (
    <Sheet title={copy.popoverTitle} onClose={onClose}>
      <Listbox
        className={styles.list}
        aria-label={copy.popoverTitle}
        value={selectedValue(word)}
        onValueChange={(value) => {
          if (value == null) return;
          onPick(value === "keep" ? -1 : Number(value));
        }}
      >
        {word.readings.map((reading, index) => (
          <ListboxItem key={`${index}:${reading.render}`} value={String(index)}>
            <span className={styles.copy}>
              <span className={styles.render} lang="hi">
                {reading.render}
              </span>
              <span className={styles.gloss}>{reading.gloss}</span>
              {index === word.guessIndex ? <span className={styles.guess}>{copy.guessLabel}</span> : null}
            </span>
            <span className={styles.lang}>{langLabel(reading.lang)}</span>
            <ListboxItemIndicator>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M3 8.5 6.2 12 13 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </ListboxItemIndicator>
          </ListboxItem>
        ))}
        <ListboxItem value="keep">{copy.keepOption}</ListboxItem>
      </Listbox>
    </Sheet>
  );
}
