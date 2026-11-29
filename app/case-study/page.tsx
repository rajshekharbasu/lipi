import type { Metadata } from "next";
import Link from "next/link";
import styles from "./case.module.css";

export const metadata: Metadata = {
  title: "Case study · Lipi",
  description: "Notes for the Lipi case study. The writeup itself is still to be written.",
};

export default function CaseStudyPage() {
  return (
    <article className={styles.page}>
      <p className={styles.back}>
        <Link href="/">Back to Lipi</Link>
      </p>
      <h1>Case study</h1>
      <p className={styles.note}>
        TODO [HUMAN]: write this page, about 600 words, in the order below. Do not treat the
        placeholders as findings.
      </p>
      <section>
        <h2>Summary</h2>
        <p>TODO: three lines. The problem, what you built, what you found. One looping clip of the flip.</p>
      </section>
      <section>
        <h2>The problem</h2>
        <p>
          TODO: two anonymised messages, the ambiguous word marked, and what the real transliteration
          playground returned. See docs/reality-check.md.
        </p>
      </section>
      <section>
        <h2>When should it ask?</h2>
        <p>A shows the ambiguity while you type. B asks at send, and only if a word could be read two ways. C sends immediately and lets you fix the word in the bubble.</p>
      </section>
      <section>
        <h2>What testing showed</h2>
        <p>TODO: three findings, one quote each, and which variant won. Six people can surface problems. They do not prove a preference.</p>
      </section>
      <section>
        <h2>Where this could live</h2>
        <p>TODO: three sentences. Text input in a conversational agent, preparing native script for speech, input on a small screen. No overclaiming.</p>
      </section>
      <section>
        <h2>How it was built</h2>
        <p>
          TODO: spec-first, with a coding agent. Link the spec. Say plainly that the model responses are
          scripted and there are no live model calls.
        </p>
        <p className={styles.note}>Scripted responses, no live model calls.</p>
      </section>
    </article>
  );
}
