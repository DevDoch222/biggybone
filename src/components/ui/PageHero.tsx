"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ease } from "./motion";

export function PageHero({
  word,
  title,
  sub,
  image,
  crumb,
}: {
  word: string;
  title: string;
  sub: string;
  image: string;
  crumb: { label: string; href?: string }[];
}) {
  return (
    <section className="container-x pt-2">
      <div className="relative isolate flex min-h-[320px] items-end overflow-hidden rounded-[1.5rem] bg-sand p-5 sm:min-h-[380px] sm:rounded-[2rem] sm:p-10">
        <motion.div className="absolute inset-0 -z-20" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease }}>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent" />
        <motion.p
          aria-hidden
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease }}
          className="pointer-events-none absolute inset-x-0 top-2 -z-10 select-none text-center text-[22vw] font-extrabold leading-none tracking-tighter text-white/25 mix-blend-overlay lg:text-[15rem]"
        >
          {word}
        </motion.p>
        <div className="max-w-2xl text-white">
          <motion.nav
            aria-label="Breadcrumb"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-4 flex items-center gap-1 text-xs text-white/70"
          >
            <Link href="/" className="hover:text-white">Home</Link>
            {crumb.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3" />
                {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}
              </span>
            ))}
          </motion.nav>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.9, ease }}
            className="text-3xl font-semibold tracking-tight sm:text-6xl"
          >
            {title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.9, ease }}
            className="mt-3 max-w-lg text-white/80"
          >
            {sub}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
