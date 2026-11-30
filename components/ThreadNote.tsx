"use client";

import { copy } from "@/lib/copy";
import styles from "./ThreadNote.module.css";

export function ThreadNote({ onMore, onDemo }: { onMore: () => void; onDemo: () => void }) {
  return (
    <div className={styles.note} role="note">
      <p>{copy.whyNote}</p>
      <button type="button" className={styles.more} onClick={onDemo}>
        {copy.watchDemo}
      </button>
      <button type="button" className={styles.more} onClick={onMore}>
        {copy.whyMore}
      </button>
    </div>
  );
}
