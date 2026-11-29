"use client";

import { Button } from "@ui-sdk/react/button";
import { copy } from "@/lib/copy";
import styles from "./IntroGate.module.css";

const beats = [
  { title: copy.gateSee, body: copy.gateSeeBody },
  { title: copy.gateFix, body: copy.gateFixBody },
  { title: copy.gateKeep, body: copy.gateKeepBody },
];

export function IntroGate({ onShow, onSkip }: { onShow: () => void; onSkip: () => void }) {
  return (
    <div className={styles.gate}>
      <div className={styles.mark} aria-hidden="true">
        <span className={styles.ink} />
        <span className={styles.spectrum} />
      </div>
      <h1 className={styles.title}>{copy.gateTitle}</h1>
      <p className={styles.body}>{copy.gateBody}</p>
      <div className={styles.sample}>
        <span className={styles.roman}>main</span>
        <span className={styles.native} lang="hi">
          मेन
        </span>
        <span className={styles.dots} />
        <span className={styles.note}>{copy.gateSampleNote}</span>
      </div>
      <ol className={styles.beats}>
        {beats.map((beat, index) => (
          <li key={beat.title}>
            <span className={styles.index}>{index + 1}</span>
            <span>
              <span className={styles.beatTitle}>{beat.title}</span>
              <span className={styles.beatBody}>{beat.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <Button className={styles.show} data-variant="solid" onClick={onShow}>
        {copy.gateShow}
      </Button>
      <Button className={styles.skip} onClick={onSkip}>
        {copy.skip}
      </Button>
    </div>
  );
}
