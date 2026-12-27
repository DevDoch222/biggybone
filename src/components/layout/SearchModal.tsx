"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchIndex } from "@/lib/data";

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open && <SearchPanel onClose={onClose} />}</AnimatePresence>;
}

/** Mounted only while open, so its query/selection state starts fresh each time. */
function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = term
      ? searchIndex.filter((i) => i.title.toLowerCase().includes(term) || i.kind.toLowerCase().includes(term))
      : searchIndex.filter((i) => i.kind !== "FAQ");
    return list.slice(0, 8);
  }, [q]);

  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      go(results[active].href);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/40 p-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            initial={{ y: -20, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-black/5 px-5 py-4">
              <Search className="size-5 text-muted" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKey}
                placeholder="Search services, prices, FAQs…"
                className="flex-1 bg-transparent text-sm outline-none"
                aria-label="Search"
              />
              <button onClick={onClose} className="rounded-full p-1 text-muted hover:bg-cream" aria-label="Close search">
                <X className="size-4" />
              </button>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">No results for “{q}”</li>}
              {results.map((r, i) => (
                <li key={r.href + r.title}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r.href)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
                      i === active ? "bg-brand-soft text-brand" : "text-ink"
                    }`}
                  >
                    <span className="truncate">{r.title}</span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                      {r.kind}
                      {i === active && <CornerDownLeft className="size-3.5" />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
  );
}
