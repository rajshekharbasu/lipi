"use client";

import { checkCount, copy } from "@/lib/copy";
import styles from "./CheckChip.module.css";

export function CheckChip({ count, onNext }: { count: number; onNext: () => void }) {
  return (
    <div className={styles.chip} role="status">
      <span className={styles.mark} aria-hidden="true" />
      <span className={styles.label}>{checkCount(count)}</span>
      <button type="button" className={styles.next} onClick={onNext}>
        {copy.checkNext}
      </button>
    </div>
  );
}
