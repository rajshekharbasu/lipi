"use client";

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { copy } from "@/lib/copy";
import type { ViewMode } from "@/lib/types";
import styles from "./ViewSwitch.module.css";

const modes: { id: ViewMode; label: string }[] = [
  { id: "native", label: copy.hindi },
  { id: "roman", label: copy.roman },
  { id: "spoken", label: copy.spoken },
];

export function ViewSwitch({ view, onChange }: { view: ViewMode; onChange: (view: ViewMode) => void }) {
  return (
    <SegmentedControl
      className={styles.switch}
      aria-label="Script view"
      value={view}
      onValueChange={(value) => {
        if (value === "native" || value === "roman" || value === "spoken") onChange(value);
      }}
    >
      <SegmentedControlIndicator />
      {modes.map((mode) => (
        <SegmentedControlItem key={mode.id} value={mode.id} lang={mode.id === "native" ? "hi" : undefined}>
          {mode.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
