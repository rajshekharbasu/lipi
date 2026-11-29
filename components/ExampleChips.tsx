"use client";

import { Button } from "@ui-sdk/react/button";
import { copy } from "@/lib/copy";
import type { Scenario } from "@/lib/types";
import styles from "./ExampleChips.module.css";

interface ExampleChipsProps {
  scenarios: Scenario[];
  onPick: (id: string) => void;
}

export function ExampleChips({ scenarios, onPick }: ExampleChipsProps) {
  return (
    <div className={styles.scroller}>
      <div className={styles.row} role="list" aria-label={copy.examples}>
        {scenarios.map((scenario) => (
          <Button key={scenario.id} className={styles.chip} onClick={() => onPick(scenario.id)}>
            {scenario.chip}
          </Button>
        ))}
      </div>
    </div>
  );
}
