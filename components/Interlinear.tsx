"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { SlotText } from "slot-text/react";
import { copy } from "@/lib/copy";
import type { ViewMode, WordState } from "@/lib/types";
import { ProseWord } from "./ProseWord";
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
  segments: number[][];
  segmented: boolean;
  activeSegment: number;
  focusId: string | null;
  onOpen: (id: string, anchor: HTMLElement) => void;
  onRetry: (id: string) => void;
  onDismissCoach: () => void;
  onExpand: (id: string) => void;
  onFocused: () => void;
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
  segments,
  segmented,
  activeSegment,
  focusId,
  onOpen,
  onRetry,
  onDismissCoach,
  onExpand,
  onFocused,
}: InterlinearProps) {
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeSegment, segmented]);

  useEffect(() => {
    if (!focusId) return;
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-word-id="${CSS.escape(focusId)}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "nearest" });
    onOpen(focusId, el);
    onFocused();
  }, [focusId, onOpen, onFocused]);

  function renderColumn(column: Column, index: number) {
    if (!column.word) {
      return (
        <div key={`typing-${index}`} className={styles.typing}>
          <span className={styles.roman}>{column.typing}</span>
          <span className={styles.slot} />
        </div>
      );
    }
    const coached = coachCore === column.word.token.core && column.word.ambiguous;
    const columnView = view === "roman" ? "roman" : "native";
    return (
      <WordColumn
        key={column.word.token.id}
        word={column.word}
        view={columnView}
        showAmbiguous={showAmbiguous}
        flash={flashId === column.word.token.id}
        coached={coached}
        onOpen={onOpen}
        onRetry={onRetry}
        onDismissCoach={onDismissCoach}
      />
    );
  }

  function renderSegmented() {
    const blocks: ReactNode[] = [];
    let prose: number[] = [];
    const flush = (key: string) => {
      if (prose.length === 0) return;
      const run = prose;
      prose = [];
      blocks.push(
        <p key={key} className={styles.prose} lang="hi">
          {run.map((index, n) => {
            const column = columns[index];
            if (!column) return null;
            return (
              <Fragment key={column.word?.token.id ?? `typing-${index}`}>
                {n > 0 ? " " : null}
                {column.word ? (
                  <ProseWord
                    word={column.word}
                    showAmbiguous={showAmbiguous}
                    flash={flashId === column.word.token.id}
                    onTap={onExpand}
                  />
                ) : (
                  <span className={styles.typingInline}>{column.typing}</span>
                )}
              </Fragment>
            );
          })}
        </p>,
      );
    };
    segments.forEach((segment, s) => {
      if (s !== activeSegment) {
        prose.push(...segment);
        return;
      }
      flush(`prose-${s}`);
      blocks.push(
        <motion.div
          key={`active-${s}`}
          ref={activeRef}
          className={styles.active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.12 }}
        >
          {segment.map((index) => (columns[index] ? renderColumn(columns[index], index) : null))}
        </motion.div>,
      );
    });
    flush("prose-end");
    return blocks;
  }

  return (
    <section ref={rootRef} className={`${styles.wrap} ${coachCore ? styles.withCoach : ""}`} aria-label="How Lipi read this">
      {remembered ? <p className={styles.chip}>{copy.rememberedChip}</p> : null}
      {view === "spoken" ? (
        <div>
          <p className={styles.typed} lang="hi-Latn">
            {typed}
          </p>
          {reduced ? (
            <p className={styles.spoken} lang="hi">
              {spoken}
            </p>
          ) : (
            <SlotText
              className={styles.spoken}
              lang="hi"
              text={spoken}
              options={{ rollBy: "word", direction: "up", duration: 240, stagger: 22, bounce: 0.1 }}
            />
          )}
        </div>
      ) : segmented ? (
        renderSegmented()
      ) : (
        <div className={styles.line}>{columns.map((column, index) => renderColumn(column, index))}</div>
      )}
    </section>
  );
}
