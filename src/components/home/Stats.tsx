"use client";

import { animate, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { stats } from "@/lib/data";

function Counter({ value, decimals = 0, suffix }: { value: number; decimals?: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, { duration: 2, ease: [0.22, 1, 0.36, 1], onUpdate: setN });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      <span className="text-blush">{suffix}</span>
    </span>
  );
}

export function Stats() {
  return (
    <section className="container-x">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid grid-cols-2 gap-y-10 overflow-hidden rounded-[2rem] bg-brand px-4 py-12 text-white sm:px-6 sm:py-14 md:grid-cols-4"
      >
        <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-white/5" />
        <div aria-hidden className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/5" />
        {stats.map((s) => (
          <div key={s.label} className="relative text-center">
            <p className="text-3xl font-bold tracking-tight sm:text-5xl">
              <Counter value={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-sm text-white/70">{s.label}</p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
