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
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogClose>{copy.close}</DialogClose>
        {children}
      </DialogContent>
    </Dialog>
  );
}
