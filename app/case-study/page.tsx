import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { CASE_STUDY_READY } from "@/lib/flags";
import { caseStudy as cs } from "./content";
import styles from "./case.module.css";

export const metadata: Metadata = {
  title: "Case study · Lipi",
  description: cs.summary.problem,
  robots: CASE_STUDY_READY ? undefined : { index: false, follow: false },
};

function Marked({ text, mark }: { text: string; mark: string }) {
  const at = text.indexOf(mark);
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className={styles.mark}>{mark}</mark>
      {text.slice(at + mark.length)}
    </>
  );
}

export default function CaseStudyPage() {
  return (
    <article className={styles.page}>
      <p className={styles.back}>
        <Link href="/">← Back to Lipi</Link>
      </p>
      <h1>{cs.title}</h1>

      <section className={styles.summary} aria-label="Summary">
        <dl>
          <dt>Problem</dt>
          <dd>{cs.summary.problem}</dd>
          <dt>What I built</dt>
          <dd>{cs.summary.built}</dd>
          <dt>What I found</dt>
          <dd>{cs.summary.found}</dd>
        </dl>
        <video className={styles.clip} src={cs.summary.clip} autoPlay muted loop playsInline aria-label={cs.summary.clipAlt} />
      </section>

      <section>
        <h2>The problem</h2>
        {cs.problem.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <ol className={styles.examples}>
          {cs.problem.examples.map((example) => (
            <li key={example.text}>
              <p className={styles.example} lang="hi-Latn">
                <Marked text={example.text} mark={example.mark} />
              </p>
              <p className={styles.note}>{example.note}</p>
            </li>
          ))}
        </ol>
        <p>{cs.problem.reality}</p>
        <p className={styles.thesis}>{cs.thesis}</p>
      </section>

      <section>
        <h2>When should it ask?</h2>
        <div className={styles.variants}>
          {cs.variants.map((variant) => (
            <figure key={variant.id}>
              {/* Static export cannot run next/image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={variant.image}
                alt={`Variant ${variant.id}, ${variant.name}`}
                width={390}
                height={844}
                loading="lazy"
              />
              <figcaption>
                <strong>
                  {variant.id} · {variant.name}.
                </strong>{" "}
                {variant.line}
              </figcaption>
            </figure>
          ))}
        </div>
        <p>{cs.longMessages}</p>
      </section>

      <section>
        <h2>What testing showed</h2>
        <p>{cs.testing.method}</p>
        <ol className={styles.findings}>
          {cs.testing.findings.map((finding) => (
            <li key={finding.text}>
              <p>{finding.text}</p>
              <blockquote>
                <p>“{finding.quote}”</p>
                <footer>{finding.who}</footer>
              </blockquote>
            </li>
          ))}
        </ol>
        <p>{cs.testing.result}</p>
        <p className={styles.note}>{cs.testing.caveat}</p>
      </section>

      <section>
        <h2>Where this could live at Sarvam</h2>
        <ul className={styles.plain}>
          {cs.sarvam.map((item) => (
            <li key={item.label}>
              <strong>{item.label}.</strong> {item.text}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>How I built it</h2>
        {cs.build.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className={styles.note}>
          {copy.aboutScripted} {copy.aboutBy}
        </p>
      </section>
    </article>
  );
}
