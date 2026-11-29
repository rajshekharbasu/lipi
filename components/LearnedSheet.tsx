"use client";

import { Button } from "@ui-sdk/react/button";
import { copy } from "@/lib/copy";
import { interpret } from "@/lib/fakeModel";
import type { MemoryMap, Token } from "@/lib/types";
import { Sheet } from "./Sheet";
import styles from "./LearnedSheet.module.css";

interface LearnedSheetProps {
  memory: MemoryMap;
  onRemove: (core: string) => void;
  onForget: () => void;
  onClose: () => void;
}

function tokenFor(core: string): Token {
  return { id: `0:${core}`, index: 0, raw: core, core, lead: "", trail: "" };
}

function learnedLabel(core: string, index: number): { render: string; gloss: string } {
  if (index === -1) return { render: core, gloss: "kept as typed" };
  const [word] = interpret([tokenFor(core)]);
  const reading = word?.readings[index];
  if (!reading) return { render: core, gloss: "" };
  return { render: reading.render, gloss: reading.gloss };
}

export function LearnedSheet({ memory, onRemove, onForget, onClose }: LearnedSheetProps) {
  const entries = Object.entries(memory)
    .filter(([, entry]) => entry.count >= 2)
    .sort((a, b) => b[1].lastUsed - a[1].lastUsed);

  return (
    <Sheet title={copy.learnedTitle} onClose={onClose}>
      {entries.length === 0 ? <p className={styles.empty}>{copy.learnedEmpty}</p> : null}
      <ul className={styles.list}>
        {entries.map(([core, entry]) => {
          const label = learnedLabel(core, entry.index);
          return (
            <li key={core} className={styles.row}>
              <span>
                <span className={styles.core}>{core}</span>
                <span className={styles.render} lang="hi">
                  {label.render}
                </span>
                <span className={styles.gloss}>{label.gloss}</span>
              </span>
              <Button className={styles.remove} onClick={() => onRemove(core)}>
                {copy.remove}
              </Button>
            </li>
          );
        })}
      </ul>
      <Button className={styles.forget} onClick={onForget}>
        {copy.reset}
      </Button>
    </Sheet>
  );
}
