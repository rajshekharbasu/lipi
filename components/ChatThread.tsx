"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ChatBubble } from "@/lib/types";
import { Bubble } from "./Bubble";
import styles from "./ChatThread.module.css";

interface ChatThreadProps {
  messages: ChatBubble[];
  coachCore: string | null;
  note?: ReactNode;
  onOpen: (bubbleId: string, wordId: string, anchor: HTMLElement) => void;
  onDismissCoach: () => void;
}

export function ChatThread({ messages, coachCore, note, onOpen, onDismissCoach }: ChatThreadProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div ref={ref} className={styles.thread} role="log" aria-live="off" aria-relevant="additions">
      {note}
      {messages.map((bubble) => (
        <Bubble
          key={bubble.id}
          bubble={bubble}
          coachCore={bubble.from === "me" ? coachCore : null}
          onOpen={(wordId, anchor) => onOpen(bubble.id, wordId, anchor)}
          onDismissCoach={onDismissCoach}
        />
      ))}
    </div>
  );
}
