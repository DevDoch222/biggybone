"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { gallery } from "@/lib/data";

const tags = ["All", "Dogs", "Cats", "Play", "Spa"] as const;

export function GalleryGrid() {
  const [tag, setTag] = useState<(typeof tags)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);
  const items = gallery.filter((g) => tag === "All" || g.tag === tag);

  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step]);

  useLayoutEffect(() => () => setOpen(null), []);

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter photos">
        {tags.map((t) => (
          <button key={t} onClick={() => setTag(t)} aria-pressed={tag === t} className="relative rounded-full px-5 py-2 text-sm font-medium">
            {tag === t && <motion.span layoutId="gallery-tag" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className={`relative z-10 ${tag === t ? "text-white" : "text-muted hover:text-ink"}`}>{t}</span>
          </button>
        ))}
      </div>

      <motion.ul layout className="mt-10 grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-4 sm:auto-rows-[200px] md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {items.map((g, i) => (
            <motion.li
              key={g.src}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              className={i % 5 === 0 || i % 7 === 3 ? "row-span-2" : ""}
            >
              <button
                onClick={() => setOpen(i)}
                className="group relative block size-full overflow-hidden rounded-2xl bg-sand"
                aria-label={`Open photo: ${g.alt}`}
              >
                <Image src={g.src} alt={g.alt} fill sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />
                <span className="absolute inset-x-2 bottom-2 translate-y-2 rounded-xl bg-white/85 px-3 py-2 text-left text-xs font-medium opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {g.alt}
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {open !== null && items[open] && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/90 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={items[open].alt}
          >
            <button className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close">
              <X className="size-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous photo">
              <ChevronLeft className="size-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next photo">
              <ChevronRight className="size-5" />
            </button>
            <motion.figure
              key={items[open].src}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="relative h-[75vh] w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={items[open].src} alt={items[open].alt} fill sizes="100vw" className="rounded-2xl object-contain" />
              <figcaption className="absolute -bottom-10 inset-x-0 text-center text-sm text-white/70">
                {items[open].alt} · {open + 1}/{items.length}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
