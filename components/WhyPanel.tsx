"use client";

import Link from "next/link";
import { copy } from "@/lib/copy";
import { CASE_STUDY_READY } from "@/lib/flags";
import styles from "./WhyPanel.module.css";

export function WhyPanel({ onAbout }: { onAbout: () => void }) {
  return (
    <aside className={styles.panel} aria-labelledby="why-title">
      <p className={styles.eyebrow}>{copy.whyEyebrow}</p>
      <h2 id="why-title" className={styles.title}>
        {copy.whyTitle}
      </h2>
      <p className={styles.body}>{copy.whyBody1}</p>
      <div className={styles.example} aria-hidden="true">
        <span className={styles.pair}>
          <span className={styles.roman}>main</span>
          <span className={styles.native} lang="hi">
            मैं
          </span>
          <span className={styles.gloss}>I</span>
        </span>
        <span className={styles.or}>or</span>
        <span className={styles.pair}>
          <span className={styles.roman}>main</span>
          <span className={styles.native} lang="hi">
            मेन
          </span>
          <span className={styles.gloss}>main (primary)</span>
        </span>
      </div>
      <p className={styles.body}>{copy.whyBody2}</p>
      <p className={styles.try}>{copy.whyTry}</p>
      <p className={styles.links}>
        {CASE_STUDY_READY ? <Link href="/case-study">{copy.caseStudy}</Link> : null}
        <button type="button" onClick={onAbout}>
          {copy.about}
        </button>
      </p>
      <p className={styles.fine}>{copy.aboutScripted}</p>
    </aside>
  );
}
