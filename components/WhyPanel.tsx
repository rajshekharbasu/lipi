"use client";

import Link from "next/link";
import { caseStudy } from "@/app/case-study/content";
import { copy } from "@/lib/copy";
import { CASE_STUDY_READY } from "@/lib/flags";
import styles from "./WhyPanel.module.css";

const unfinished = (value: string) => /TODO|\[HUMAN\]/.test(value);

export function WhyPanel({ onAbout, onDemo }: { onAbout: () => void; onDemo: () => void }) {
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
        <button type="button" onClick={onDemo}>
          {copy.watchDemo}
        </button>
        <button type="button" onClick={onAbout}>
          {copy.about}
        </button>
      </p>
      <p className={styles.fine}>{copy.aboutScripted}</p>

      <div className={styles.study}>
        <h3>{caseStudy.title}</h3>
        <p>{caseStudy.summary.problem}</p>
        <p>{caseStudy.summary.built}</p>
        {unfinished(caseStudy.summary.found) ? null : <p>{caseStudy.summary.found}</p>}

        <h3>The problem</h3>
        {caseStudy.problem.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {unfinished(caseStudy.problem.reality) ? null : <p>{caseStudy.problem.reality}</p>}
        <p className={styles.thesis}>{caseStudy.thesis}</p>

        <h3>When should it ask?</h3>
        <ol className={styles.variants}>
          {caseStudy.variants.map((variant) => (
            <li key={variant.id}>
              <strong>
                {variant.id} · {variant.name}.
              </strong>{" "}
              {variant.line}
            </li>
          ))}
        </ol>
        <p>{caseStudy.longMessages}</p>

        <h3>Where this could live at Sarvam</h3>
        <ul className={styles.variants}>
          {caseStudy.sarvam.map((item) => (
            <li key={item.label}>
              <strong>{item.label}.</strong> {item.text}
            </li>
          ))}
        </ul>

        <h3>How I built it</h3>
        {caseStudy.build.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </aside>
  );
}
