"use client";

import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import type { ReactNode } from "react";
import { copy } from "@/lib/copy";
import styles from "./Sheet.module.css";

export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog
      open
      presentation="auto"
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogBackdrop />
      <DialogContent className={styles.sheet}>
        <div className={styles.head}>
          <DialogTitle className={styles.title}>{title}</DialogTitle>
          <DialogClose className={styles.close}>{copy.close}</DialogClose>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
