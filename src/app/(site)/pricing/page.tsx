import type { Metadata } from "next";
import Image from "next/image";
import { CalendarCheck, Check, ShieldCheck } from "lucide-react";
import { admission, included, sizeGuide, terms } from "@/lib/rates";
import { img } from "@/lib/images";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { CTA } from "@/components/ui/CTA";
import { RateTables } from "@/components/pricing/RateTables";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "BiggyBone PetHub boarding rates in naira, per pet per 24 hours: dogs by size, cats, rabbits and hamsters, with our food or your own. Size guide, what's included and booking terms.",
};

export default function PricingPage() {
  return (
    <>
      <PageHero
        word="pricing"
        title="Pricing"
        sub="Simple daily rates per pet. Pay less when you bring your pet's own food."
        image={img.dogAndCat}
        crumb={[{ label: "Pricing" }]}
      />

      <section className="container-x py-14 sm:py-20">
        <Reveal>
          <SectionHeading
            badge="Boarding rates"
            title="Our pricing list"
            sub="All prices are per pet, per 24 hours. Pick a category to start a booking."
          />
        </Reveal>
        <div className="mt-10">
          <RateTables />
        </div>
        <Reveal delay={0.15} className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/book" arrow className="px-6 py-3">Book a stay</ButtonLink>
          <WhatsAppButton text="Hi BiggyBone, I have a question about your boarding prices." size="md">Ask on WhatsApp</WhatsAppButton>
        </Reveal>
      </section>

      <section id="size-guide" className="container-x scroll-mt-24">
        <Reveal>
          <SectionHeading badge="Not sure?" title="Dog size guide" sub="Weight decides the rate. Here are some typical breeds in each size." />
        </Reveal>
        <Stagger className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {sizeGuide.map((g) => (
            <StaggerItem key={g.name} className="h-full">
              <article className="group h-full rounded-[1.75rem] bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
                <div className="relative aspect-square overflow-hidden rounded-[1.4rem] bg-sand">
                  <Image src={g.image} alt={`A ${g.name.toLowerCase()} dog`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">{g.name}</span>
                </div>
                <div className="p-3 sm:p-4">
                  <p className="text-sm font-semibold text-brand">{g.weight}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{g.breeds}</p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x grid gap-4 pt-16 sm:pt-24 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="h-full rounded-[1.75rem] bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">What&apos;s included in boarding?</h2>
            <p className="mt-1 text-sm text-muted">Every boarding fee covers:</p>
            <ul className="mt-6 space-y-3">
              {included.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><Check className="size-3.5" /></span>
                  <span className="pt-0.5">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="h-full">
          <div id="terms" className="h-full scroll-mt-24 overflow-hidden rounded-[1.75rem] bg-ink text-white">
            <div className="flex items-center gap-3 p-6 sm:px-8 sm:pt-8">
              <span className="grid size-10 place-items-center rounded-full bg-white/10"><CalendarCheck className="size-5" /></span>
              <h2 className="text-2xl font-semibold tracking-tight">Booking & payment terms</h2>
            </div>
            <dl className="divide-y divide-white/10 px-6 pb-4 sm:px-8">
              {terms.map((t) => (
                <div key={t.label} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] gap-4 py-3 text-sm">
                  <dt className="font-medium text-white/60">{t.label}</dt>
                  <dd className={t.label === "Booking deposit" ? "font-bold text-blush" : ""}>{t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </section>

      <section id="requirements" className="container-x scroll-mt-24 pt-4">
        <Reveal>
          <div className="rounded-[1.75rem] border-2 border-brand/15 bg-brand-soft/60 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-brand text-white"><ShieldCheck className="size-5" /></span>
              <h2 className="text-2xl font-semibold tracking-tight">Admission requirements</h2>
            </div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {admission.map((t) => (
                <li key={t} className="flex items-start gap-3 rounded-2xl bg-white p-4 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>
      <CTA />
    </>
  );
}
