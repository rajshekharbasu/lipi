"use client";

import { Button } from "@ui-sdk/react/button";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import { copy, reviewTitle } from "@/lib/copy";
import type { WordState } from "@/lib/types";
import { Sheet } from "./Sheet";
import styles from "./ReviewSheet.module.css";

interface ReviewSheetProps {
  words: WordState[];
  onPick: (id: string, index: number) => void;
  onSend: () => void;
  onClose: () => void;
}

export function ReviewSheet({ words, onPick, onSend, onClose }: ReviewSheetProps) {
  return (
    <Sheet title={reviewTitle(words.length)} onClose={onClose}>
      <div className={styles.list}>
        {words.map((word) => {
          const current = word.chosenIndex === -1 ? "keep" : String(word.chosenIndex ?? word.guessIndex);
          return (
            <RadioGroup
              key={word.token.id}
              className={styles.group}
              aria-label={word.token.core}
              value={current}
              onValueChange={(value) => {
                if (value == null) return;
                onPick(word.token.id, value === "keep" ? -1 : Number(value));
              }}
            >
              {word.readings.map((reading, index) => (
                <label key={`${reading.render}-${index}`} className={styles.row}>
                  <Radio value={String(index)}>
                    <RadioIndicator />
                  </Radio>
                  <span className={styles.render} lang="hi">
                    {reading.render}
                  </span>
                  <span className={styles.gloss}>{reading.gloss}</span>
                  {index === word.guessIndex ? <span className={styles.guess}>{copy.guessLabel}</span> : null}
                </label>
              ))}
              <label className={styles.row}>
                <Radio value="keep">
                  <RadioIndicator />
                </Radio>
                <span>{copy.keepOption}</span>
              </label>
            </RadioGroup>
          );
        })}
      </div>
      <Button className={styles.send} data-variant="solid" data-agent-confirm={copy.sendConfirm} onClick={onSend}>
        {copy.reviewButton}
      </Button>
    </Sheet>
  );
}
