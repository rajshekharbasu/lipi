"use client";

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import type { Variant } from "@/lib/types";
import styles from "./VariantSwitcher.module.css";

const variants: Variant[] = ["a", "b", "c"];

interface VariantSwitcherProps {
  variant: Variant;
  onChange: (variant: Variant) => void;
}

export function VariantSwitcher({ variant, onChange }: VariantSwitcherProps) {
  return (
    <SegmentedControl
      className={styles.switcher}
      aria-label="When Lipi asks"
      value={variant}
      onValueChange={(value) => {
        if (value === "a" || value === "b" || value === "c") onChange(value);
      }}
    >
      <SegmentedControlIndicator />
      {variants.map((item) => (
        <SegmentedControlItem key={item} value={item}>
          {item.toUpperCase()}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
