"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { img } from "@/lib/images";
import { currency } from "@/lib/pricing";
import { lowestRate, lowestRateFor } from "@/lib/rates";
import { buttonClass } from "@/components/ui/Button";
import { ease } from "@/components/ui/motion";

const floatCards = [
  { title: "Dog Boarding", meta: "Small to XL dogs", price: lowestRateFor("dog"), unit: "/day", image: img.cozyBed, href: "/book?pet=dog-small" },
  { title: "Cats & Small Pets", meta: "Cats, rabbits, hamsters", price: lowestRate, unit: "/day", image: img.catGreenEyes, href: "/pricing" },
];

const word = "pethub";

export function Hero({ rating }: { rating?: { average: number; count: number } }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textX = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <section ref={ref} className="container-x pt-2">
      <div className="relative isolate min-h-[620px] overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] bg-[#dcbcb0] lg:min-h-[600px]">
        {/* Photo */}
        <motion.div style={{ y: bgY, scale: imgScale }} className="absolute inset-0 -z-20">
          <Image
            src={img.heroDog}
            alt="A happy Jack Russell terrier looking at the camera"
            fill
            priority
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover object-[60%_center] md:object-center"
          />
        </motion.div>
        {/* Legibility washes */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/50 via-transparent to-white/40 md:bg-gradient-to-r md:from-white/70 md:via-white/10 md:to-white/40" />

        {/* Giant faded word */}
        <motion.p
          style={{ x: textX }}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-4 -z-10 flex select-none justify-center whitespace-nowrap text-[30vw] font-extrabold leading-none tracking-tighter text-white/45 mix-blend-soft-light lg:text-[19rem]"
        >
          {word.split("").map((c, i) => (
            <motion.span
              key={i}
              initial={{ y: "40%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.06, duration: 1, ease }}
            >
              {c}
            </motion.span>
          ))}
        </motion.p>

        <div className="relative grid h-full min-h-[620px] grid-cols-1 gap-8 p-5 sm:p-10 lg:min-h-[600px] lg:grid-cols-[1fr_auto]">
          {/* Left copy */}
          <div className="flex max-w-md flex-col justify-between gap-10">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8, ease }}
              className="max-w-[16rem] text-xs leading-relaxed text-ink/70"
            >
              A safe, loving home away from home for dogs, cats, rabbits and hamsters, with 24/7 supervision and regular photo & video updates.
            </motion.p>

            <div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.8, ease }}
                className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-medium backdrop-blur"
              >
                {rating && rating.count > 0 ? (
                  <>
                    <span className="flex text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`size-3 ${i < Math.round(rating.average) ? "fill-current" : "fill-black/10 text-black/15"}`} />
                      ))}
                    </span>
                    {rating.average.toFixed(1)} from {rating.count} customer review{rating.count === 1 ? "" : "s"}
                  </>
                ) : (
                  <>
                    <MapPin className="size-3 text-brand" />
                    Pet boarding in Ikosi-Ketu, Lagos
                  </>
                )}
              </motion.div>
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.6rem]">
                {["Complete Care", "for Happy Pets"].map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      className={`block ${i === 1 ? "font-normal text-ink/45" : "text-ink"}`}
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{ delay: 0.5 + i * 0.12, duration: 0.9, ease }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85, duration: 0.8, ease }}
                className="mt-7 flex flex-wrap gap-3"
              >
                <Link href="/book" className={buttonClass("dark", "px-6 py-3")}>
                  Book a Stay
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <Link href="/services" className={buttonClass("light", "px-6 py-3 bg-white/80 backdrop-blur")}>
                  Our Services
                </Link>
              </motion.div>
            </div>
          </div>

          {/* Floating cards */}
          <div className="grid grid-cols-2 gap-3 self-end sm:flex sm:items-end lg:flex-col lg:items-end lg:justify-center lg:self-center">
            {floatCards.map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + i * 0.15, duration: 0.9, ease }}
                className={i === 1 ? "lg:mr-10" : ""}
              >
                <Link
                  href={c.href}
                  className="group block w-full animate-float rounded-3xl bg-white/90 p-2.5 shadow-xl shadow-black/10 backdrop-blur transition hover:-translate-y-1 hover:shadow-2xl sm:w-44"
                  style={{ animationDelay: `${i * 1.5}s` }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-cream">
                    <Image src={c.image} alt={c.title} fill sizes="176px" className="object-cover transition duration-700 group-hover:scale-110" />
                  </div>
                  <div className="flex items-end justify-between gap-2 px-1 pb-0.5 pt-2.5">
                    <div>
                      <p className="text-xs font-semibold leading-tight sm:text-[13px]">{c.title}</p>
                      <p className="text-[10px] text-muted">{c.meta}</p>
                    </div>
                    <p className="text-right text-[13px] font-bold text-brand">
                      {currency(c.price)}
                      <span className="block text-[9px] font-medium text-muted">{c.unit}</span>
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
