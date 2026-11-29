"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { copy } from "@/lib/copy";
import { cx } from "@/lib/cx";
import type { WordState } from "@/lib/types";
import styles from "./ReadingPopover.module.css";

function ReadingList({ word, onPick }: { word: WordState; onPick: (index: number) => void }) {
  const base = useId();
  const selected = word.chosenIndex ?? word.guessIndex;
  const options = [...word.readings.map((_, index) => index), -1];
  const [active, setActive] = useState(Math.max(0, options.indexOf(selected)));
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % options.length);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current - 1 + options.length) % options.length);
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onPick(options[active] ?? selected);
    }
  }

  return (
    <ul
      ref={ref}
      role="listbox"
      tabIndex={0}
      aria-label={copy.popoverTitle}
      aria-activedescendant={`${base}-${active}`}
      className={styles.list}
      onKeyDown={onKeyDown}
    >
      {word.readings.map((reading, index) => {
        const on = index === selected;
        return (
          <li
            key={`${index}:${reading.render}`}
            id={`${base}-${index}`}
            role="option"
            aria-selected={on}
            className={cx(styles.row, active === index && styles.active)}
            onClick={() => onPick(index)}
          >
            <span className={cx(styles.dot, on && styles.on)} aria-hidden="true" />
            <span className={styles.render} lang="hi">
              {reading.render}
            </span>
            <span className={styles.gloss}>
              {reading.gloss}
              {index === word.guessIndex && word.readings.length > 1 ? ` · ${copy.guessLabel}` : ""}
            </span>
          </li>
        );
      })}
      <li
        id={`${base}-${word.readings.length}`}
        role="option"
        aria-selected={selected === -1}
        className={cx(styles.keep, active === word.readings.length && styles.active)}
        onClick={() => onPick(-1)}
      >
        {copy.keepOption}
      </li>
    </ul>
  );
}

function ReadingSummary({ word, onKeep }: { word: WordState; onKeep: () => void }) {
  const reading = word.readings[0];
  if (!reading) return null;
  return (
    <div className={styles.summary}>
      <p className={styles.meaning}>{reading.gloss}</p>
      <button type="button" className={styles.keepLink} onClick={onKeep}>
        {copy.keepOption}
      </button>
    </div>
  );
}

function AnchoredPopover({
  anchor,
  title,
  onClose,
  children,
}: {
  anchor: HTMLElement;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({ visibility: "hidden" });

  useLayoutEffect(() => {
    const pop = ref.current;
    const frame = anchor.closest<HTMLElement>("[data-phone]");
    if (!pop || !frame) return;
    const frameBox = frame.getBoundingClientRect();
    const wordBox = anchor.getBoundingClientRect();
    const width = pop.offsetWidth;
    const left = Math.min(Math.max(wordBox.left - frameBox.left, 8), Math.max(8, frameBox.width - width - 8));
    const above = wordBox.top - frameBox.top > 160;
    setStyle({
      left,
      transformOrigin: above ? "left bottom" : "left top",
      ...(above ? { bottom: frameBox.bottom - wordBox.top + 6 } : { top: wordBox.bottom - frameBox.top + 6 }),
    });
  }, [anchor]);

  useEffect(() => {
    function onDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (ref.current?.contains(target) || anchor.contains(target)) return;
      onClose();
    }
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      if (anchor.isConnected) anchor.focus();
    };
  }, [anchor, onClose]);

  return (
    <div ref={ref} className={styles.popover} style={style} role="dialog" aria-label={title}>
      {children}
    </div>
  );
}

export function ReadingPopover({
  word,
  anchor,
  onClose,
  onPick,
}: {
  word: WordState;
  anchor: HTMLElement;
  onClose: () => void;
  onPick: (index: number) => void;
}) {
  const choosing = word.readings.length > 1;
  return (
    <AnchoredPopover anchor={anchor} title={choosing ? copy.popoverTitle : word.token.core} onClose={onClose}>
      {choosing ? (
        <>
          <p className={styles.title}>{copy.popoverTitle}</p>
          <ReadingList word={word} onPick={onPick} />
        </>
      ) : (
        <ReadingSummary word={word} onKeep={() => onPick(-1)} />
      )}
    </AnchoredPopover>
  );
}
