"use client";

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { copy } from "@/lib/copy";
import styles from "./DemoDialog.module.css";

export function DemoDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogBackdrop />
      <DialogContent className={styles.dialog}>
        <div className={styles.head}>
          <DialogTitle className={styles.title}>{copy.watchDemo}</DialogTitle>
          <DialogClose className={styles.close}>{copy.close}</DialogClose>
        </div>
        <video className={styles.video} src="/demo.mp4" controls autoPlay playsInline />
      </DialogContent>
    </Dialog>
  );
}
