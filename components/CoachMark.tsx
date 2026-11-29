"use client";

import { Button } from "@ui-sdk/react/button";
import styles from "./CoachMark.module.css";

interface CoachMarkProps {
  text: string;
  onDismiss: () => void;
}

export function CoachMark({ text, onDismiss }: CoachMarkProps) {
  return (
    <div className={styles.mark} role="status">
      <span className={styles.pulse} aria-hidden="true" />
      <span>{text}</span>
      <Button className={styles.dismiss} aria-label="Dismiss tip" onClick={onDismiss}>
        ×
      </Button>
    </div>
  );
}
