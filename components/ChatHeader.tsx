"use client";

import { Button } from "@ui-sdk/react/button";
import { copy } from "@/lib/copy";
import styles from "./ChatHeader.module.css";

interface ChatHeaderProps {
  contact: string;
  showSkip: boolean;
  onSkip: () => void;
  onAbout: () => void;
}

export function ChatHeader({ contact, showSkip, onSkip, onAbout }: ChatHeaderProps) {
  return (
    <header className={`${styles.header} glass`}>
      <span className={styles.back} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h2 className={styles.name}>{contact}</h2>
      {showSkip ? (
        <Button className={styles.skip} onClick={onSkip}>
          {copy.skip}
        </Button>
      ) : null}
      <Button className={styles.info} aria-label={copy.about} onClick={onAbout}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 11v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="8" r="0.9" fill="currentColor" />
        </svg>
      </Button>
    </header>
  );
}
