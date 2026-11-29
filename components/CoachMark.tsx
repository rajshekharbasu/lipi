"use client";

import { Button } from "@ui-sdk/react/button";
import { useReducedMotion } from "motion/react";
import { SlotText } from "slot-text/react";
import styles from "./CoachMark.module.css";

interface CoachMarkProps {
  text: string;
  onDismiss: () => void;
}

export function CoachMark({ text, onDismiss }: CoachMarkProps) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div className={styles.mark} role="status">
      <span className={styles.pulse} aria-hidden="true" />
      {reduced ? (
        <span>{text}</span>
      ) : (
        <SlotText text={text} options={{ direction: "up", duration: 180, stagger: 12, bounce: 0 }} />
      )}
      <Button className={styles.dismiss} aria-label="Dismiss tip" onClick={onDismiss}>
        ×
      </Button>
    </div>
  );
}
