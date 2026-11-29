"use client";

import { Button } from "@ui-sdk/react/button";
import { piece, spokenPiece, wordLabel } from "@/lib/compose";
import { copy } from "@/lib/copy";
import type { ChatBubble, ViewMode, WordState } from "@/lib/types";
import { CoachMark } from "./CoachMark";
import styles from "./Bubble.module.css";

interface BubbleProps {
  bubble: ChatBubble;
  coachCore: string | null;
  onOpen: (wordId: string, anchor: HTMLElement) => void;
  onDismissCoach: () => void;
}

function bodyOf(word: WordState, view: ViewMode, replacements: Record<string, string>): string {
  if (view === "spoken") return spokenPiece(word, replacements);
  if (view === "roman") return piece(word, "roman");
  return piece(word, "native");
}

export function Bubble({ bubble, coachCore, onOpen, onDismissCoach }: BubbleProps) {
  const mine = bubble.from === "me";
  const fixable = Boolean(bubble.fixable && bubble.words && bubble.words.length > 0);
  const view = bubble.view ?? "native";
  const lang = view === "roman" ? "hi-Latn" : "hi";

  return (
    <div className={`${styles.row} ${mine ? styles.mine : styles.theirs}`}>
      <div className={styles.bubble} lang={fixable ? undefined : lang}>
        {fixable && bubble.words ? (
          <p className={styles.words}>
            {bubble.words.map((word, index) => {
              const showCoach = coachCore === word.token.core && word.ambiguous && index === bubble.words?.findIndex((item) => item.token.core === coachCore);
              const label = bodyOf(word, view, bubble.replacements ?? {});
              return (
                <span key={word.token.id} className={styles.wordWrap}>
                  {showCoach ? <CoachMark text={copy.coach1} onDismiss={onDismissCoach} /> : null}
                  <Button
                    className={`${styles.word} ${word.ambiguous ? styles.ambiguous : ""}`}
                    lang={view === "roman" ? "hi-Latn" : "hi"}
                    aria-label={wordLabel(word)}
                    onClick={(event) => onOpen(word.token.id, event.currentTarget)}
                  >
                    {label}
                  </Button>
                </span>
              );
            })}
          </p>
        ) : (
          bubble.text
        )}
        {bubble.edited ? <span className={styles.edited}>{copy.edited}</span> : null}
      </div>
    </div>
  );
}
