"use client";

import { Button } from "@ui-sdk/react/button";
import { Textarea } from "@ui-sdk/react/textarea";
import { useRef } from "react";
import { copy } from "@/lib/copy";
import { CoachMark } from "./CoachMark";
import styles from "./Composer.module.css";

interface ComposerProps {
  value: string;
  readOnly: boolean;
  canSend: boolean;
  coachSend: boolean;
  onChange: (value: string, caret: number) => void;
  onCaret: (caret: number) => void;
  onSend: () => void;
  onDismissCoach: () => void;
}

export function Composer({
  value,
  readOnly,
  canSend,
  coachSend,
  onChange,
  onCaret,
  onSend,
  onDismissCoach,
}: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  return (
    <div className={styles.row}>
      <Textarea
        ref={ref}
        className={styles.input}
        rows={1}
        autoResize
        value={value}
        readOnly={readOnly}
        placeholder={copy.placeholder}
        aria-label="Message"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        submitShortcut="enter"
        onValueChange={(next) => {
          const caret = ref.current?.selectionStart ?? next.length;
          onChange(next, caret);
          onCaret(caret);
        }}
        onSubmit={() => {
          if (canSend) onSend();
        }}
      />
      <div className={styles.sendWrap}>
        {coachSend ? <CoachMark text={copy.coachB} onDismiss={onDismissCoach} /> : null}
        <Button
          className={styles.send}
          aria-label={copy.send}
          disabled={!canSend}
          data-agent-confirm={copy.sendConfirm}
          onClick={onSend}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M5 12h12M13 6l6 6-6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
}
