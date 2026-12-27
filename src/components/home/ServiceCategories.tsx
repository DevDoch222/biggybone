import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { services } from "@/lib/data";
import { currency } from "@/lib/pricing";
import { SectionHeading } from "@/components/ui/Badge";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export function ServiceCategories() {
  const featured = services;
  return (
    <section className="container-x py-16 sm:py-24">
      <Reveal>
        <SectionHeading badge="What we do" title="Explore Our Services" />
      </Reveal>
      <Stagger className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {featured.map((s) => (
          <StaggerItem key={s.slug}>
            <Link
              href={`/services/${s.slug}`}
              className="group relative flex h-36 flex-col justify-between overflow-hidden rounded-2xl border border-brand/15 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/5"
            >
              <p className="relative z-10 max-w-[6rem] text-sm font-medium leading-tight">{s.label}</p>
              <p className="relative z-10 text-[11px] font-semibold text-brand opacity-0 transition duration-300 group-hover:opacity-100">
                {s.priceFrom !== null ? `from ${currency(s.priceFrom)}/day` : s.tagline}
              </p>
              <div className="absolute -bottom-3 -right-3 size-24 overflow-hidden rounded-2xl transition duration-500 group-hover:-rotate-6 group-hover:scale-110">
                <Image src={s.image} alt="" fill sizes="96px" className="object-cover" />
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
      <Reveal className="mt-8 flex justify-center" delay={0.2}>
        <Link href="/services" className="group inline-flex items-center gap-2 text-sm font-semibold text-brand">
          View all services
          <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </section>
  );
}
