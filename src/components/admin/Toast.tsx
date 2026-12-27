"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";

export type Flash = { ok: boolean; text: string } | null;

export function InlineFlash({ flash }: { flash: Flash }) {
  return (
    <AnimatePresence>
      {flash && (
        <motion.p
          role="status"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`flex items-center gap-1.5 text-xs font-medium ${flash.ok ? "text-emerald-700" : "text-red-600"}`}
        >
          {flash.ok ? <CheckCircle2 className="size-3.5" /> : <XCircle className="size-3.5" />}
          {flash.text}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
