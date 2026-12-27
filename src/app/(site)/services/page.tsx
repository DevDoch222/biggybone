import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/data";
import { img } from "@/lib/images";
import { currency } from "@/lib/pricing";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { CTA } from "@/components/ui/CTA";
import { Stagger, StaggerItem } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Services",
  description: "Pet boarding, grooming, health care, nutrition, training, mating and pick up & drop off at BiggyBone PetHub, Lagos.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        word="care"
        title="Services made with love"
        sub="Everything your pet needs while you're away: cozy nights, playful days, spa treatments and adventures."
        image={img.dogsRunning}
        crumb={[{ label: "Services" }]}
      />
      <section className="container-x py-14 sm:py-20">
        <Stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <StaggerItem key={s.slug} className="h-full">
              <Link
                href={`/services/${s.slug}`}
                className="group flex h-full flex-col rounded-[1.75rem] bg-white p-2.5 transition duration-500 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-black/5"
              >
                <div className="relative aspect-[16/11] overflow-hidden rounded-[1.4rem] bg-sand">
                  <Image src={s.image} alt={s.title} fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute left-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-brand backdrop-blur">
                    <ServiceIcon name={s.icon} className="size-5" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-semibold">{s.title}</h2>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream transition duration-500 group-hover:rotate-45 group-hover:bg-brand group-hover:text-white">
                      <ArrowUpRight className="size-5" />
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-sm text-muted">{s.summary}</p>
                  <p className="mt-5 text-sm">
                    {s.priceFrom !== null ? (
                      <>
                        from <span className="text-lg font-bold text-brand">{currency(s.priceFrom)}</span>
                        <span className="text-muted"> / pet / {s.unit}</span>
                      </>
                    ) : (
                      <span className="font-semibold text-brand">Price on request</span>
                    )}
                  </p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <CTA />
    </>
  );
}
