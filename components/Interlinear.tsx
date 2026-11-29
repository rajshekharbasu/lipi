"use client";

import { copy } from "@/lib/copy";
import type { ViewMode, WordState } from "@/lib/types";
import { WordColumn } from "./WordColumn";
import styles from "./Interlinear.module.css";

interface Column {
  word: WordState | null;
  typing: string | null;
}

interface InterlinearProps {
  columns: Column[];
  view: ViewMode;
  typed: string;
  spoken: string;
  showAmbiguous: boolean;
  flashId: string | null;
  coachCore: string | null;
  remembered: boolean;
  onOpen: (id: string, anchor: HTMLElement) => void;
  onRetry: (id: string) => void;
  onDismissCoach: () => void;
}

export function Interlinear({
  columns,
  view,
  typed,
  spoken,
  showAmbiguous,
  flashId,
  coachCore,
  remembered,
  onOpen,
  onRetry,
  onDismissCoach,
}: InterlinearProps) {
  return (
    <section className={`${styles.wrap} ${coachCore ? styles.withCoach : ""}`} aria-label="How Lipi read this">
      {remembered ? <p className={styles.chip}>{copy.rememberedChip}</p> : null}
      {view === "spoken" ? (
        <div>
          <p className={styles.typed} lang="hi-Latn">
            {typed}
          </p>
          <p className={styles.spoken} lang="hi">
            {spoken}
          </p>
        </div>
      ) : (
        <div className={styles.line}>
          {columns.map((column, index) => {
            if (!column.word) {
              return (
                <div key={`typing-${index}`} className={styles.typing}>
                  <span className={styles.roman}>{column.typing}</span>
                  <span className={styles.slot} />
                </div>
              );
            }
            const coached = coachCore === column.word.token.core && column.word.ambiguous;
            return (
              <WordColumn
                key={column.word.token.id}
                word={column.word}
                view={view}
                showAmbiguous={showAmbiguous}
                flash={flashId === column.word.token.id}
                coached={coached}
                onOpen={onOpen}
                onRetry={onRetry}
                onDismissCoach={onDismissCoach}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
