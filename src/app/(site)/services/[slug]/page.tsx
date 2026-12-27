import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { getService, services } from "@/lib/data";
import { currency } from "@/lib/pricing";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/Badge";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { CTA } from "@/components/ui/CTA";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: s.title, description: s.summary } : { title: "Service not found" };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();

  const idx = services.findIndex((x) => x.slug === s.slug);
  const prev = services[(idx - 1 + services.length) % services.length];
  const next = services[(idx + 1) % services.length];
  const boarding = s.slug === "pet-boarding";

  return (
    <>
      <PageHero
        word={s.title.split(" ")[0].toLowerCase()}
        title={s.title}
        sub={s.summary}
        image={s.image}
        crumb={[{ label: "Services", href: "/services" }, { label: s.title }]}
      />

      <section className="container-x grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Reveal>
            <span className="grid size-14 place-items-center rounded-2xl bg-brand text-white">
              <ServiceIcon name={s.icon} className="size-7" />
            </span>
            <p className="mt-6 text-lg leading-relaxed text-ink/80">{s.description}</p>
          </Reveal>
          <Stagger className="mt-10 grid gap-3 sm:grid-cols-2">
            {s.features.map((f) => (
              <StaggerItem key={f}>
                <div className="flex items-center gap-3 rounded-2xl bg-white p-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                    <Check className="size-4" />
                  </span>
                  <span className="text-sm font-medium">{f}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal delay={0.1} className="lg:sticky lg:top-24 lg:self-start">
          <aside className="rounded-[1.75rem] bg-ink p-8 text-white">
            {s.priceFrom !== null ? (
              <>
                <p className="text-sm text-white/60">Starting from</p>
                <p className="mt-1 text-4xl font-bold sm:text-5xl">
                  {currency(s.priceFrom)}
                  <span className="text-base font-medium text-white/60"> / pet / {s.unit}</span>
                </p>
                <p className="mt-4 text-sm text-white/70">
                  Rates depend on your pet&apos;s type and size, and you pay less when you bring their own food. 70% deposit secures your booking.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm text-white/60">Pricing</p>
                <p className="mt-1 text-3xl font-bold sm:text-4xl">On request</p>
                <p className="mt-4 text-sm text-white/70">
                  Send us a quick message and we&apos;ll give you a price. You can also add it to any boarding stay when you book.
                </p>
              </>
            )}
            {boarding ? (
              <>
                <ButtonLink href="/book" arrow className="mt-8 w-full py-3">Book a stay</ButtonLink>
                <ButtonLink href="/pricing" variant="light" className="mt-3 w-full py-3">See the full price list</ButtonLink>
              </>
            ) : (
              <>
                <WhatsAppButton text={`Hi BiggyBone, I'd like a price for ${s.title.toLowerCase()} for my pet.`} size="lg" className="mt-8 w-full">
                  Get a quote on WhatsApp
                </WhatsAppButton>
                <ButtonLink href="/book" variant="light" className="mt-3 w-full py-3">Add it to a stay</ButtonLink>
              </>
            )}
          </aside>
        </Reveal>
      </section>

      <section className="container-x">
        <div className="rounded-[2rem] bg-white p-6 sm:p-10">
          <Reveal>
            <SectionHeading align="left" badge="A day at BiggyBone" title="What to expect" />
          </Reveal>
          <Stagger className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {s.schedule.map((step, i) => (
              <StaggerItem key={step.time + i}>
                <div className="group h-full rounded-2xl border border-black/5 p-5 transition hover:border-brand/20 hover:bg-brand-soft/50">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand">{step.time}</p>
                  <p className="mt-2 font-medium">{step.activity}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="relative mt-10 aspect-[16/9] sm:aspect-[21/8] overflow-hidden rounded-[1.5rem]">
            <Image src={s.image} alt="" fill sizes="(min-width:1280px) 1200px, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      <nav aria-label="More services" className="container-x mt-10 grid grid-cols-2 gap-4">
        <Link href={`/services/${prev.slug}`} className="group rounded-2xl bg-white p-5 transition hover:shadow-lg">
          <span className="flex items-center gap-1 text-xs text-muted"><ArrowLeft className="size-3 transition group-hover:-translate-x-1" /> Previous</span>
          <span className="mt-1 block font-semibold">{prev.title}</span>
        </Link>
        <Link href={`/services/${next.slug}`} className="group rounded-2xl bg-white p-5 text-right transition hover:shadow-lg">
          <span className="flex items-center justify-end gap-1 text-xs text-muted">Next <ArrowRight className="size-3 transition group-hover:translate-x-1" /></span>
          <span className="mt-1 block font-semibold">{next.title}</span>
        </Link>
      </nav>
      <CTA />
    </>
  );
}
