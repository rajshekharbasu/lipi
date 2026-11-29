"use client";

import { Button } from "@ui-sdk/react/button";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { CASE_STUDY_READY } from "@/lib/flags";
import { audioEnabled } from "@/lib/params";
import { Sheet } from "./Sheet";
import styles from "./AboutSheet.module.css";

interface AboutSheetProps {
  compare: boolean;
  onCompare: (value: boolean) => void;
  onReplay: () => void;
  onLearned: () => void;
  onClose: () => void;
}

export function AboutSheet({ compare, onCompare, onReplay, onLearned, onClose }: AboutSheetProps) {
  const audio = audioEnabled();
  return (
    <Sheet title="Lipi" onClose={onClose}>
      <p className={styles.body}>{copy.aboutBody}</p>
      <div className={styles.lines}>
        <p>{copy.aboutDesigned}</p>
        <p>{copy.aboutScripted}</p>
        <p>{copy.aboutBy}</p>
      </div>
      {CASE_STUDY_READY ? (
        <p className={styles.links}>
          <Link href="/case-study">{copy.caseStudy}</Link>
        </p>
      ) : null}
      <Button className={styles.action} onClick={onLearned}>
        {copy.learnedLink}
      </Button>
      <Button className={styles.action} onClick={onReplay}>
        {copy.replay}
      </Button>
      <label className={styles.compare}>
        <Switch checked={compare} disabled={!audio} onCheckedChange={onCompare} aria-label={copy.compare}>
          <SwitchThumb />
        </Switch>
        <span>{copy.compare}</span>
      </label>
    </Sheet>
  );
}
