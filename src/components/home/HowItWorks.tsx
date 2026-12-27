import Image from "next/image";
import { steps } from "@/lib/data";
import { img } from "@/lib/images";
import { SectionHeading } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export function HowItWorks() {
  return (
    <section className="container-x">
      <div className="grid items-center gap-10 rounded-[2rem] bg-white p-6 sm:p-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-sand">
          <Image src={img.dogAndCat} alt="A dog and a cat cuddling on the grass" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/85 p-3 backdrop-blur-md">
            <span className="grid size-11 place-items-center rounded-xl bg-brand text-lg font-bold text-white">24/7</span>
            <p className="text-sm font-medium leading-tight">Carers on-site day & night, with our partner vet always on call.</p>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <SectionHeading align="left" badge="How it works" title={<>Booking a stay is <span className="text-muted">easier than a walk in the park</span></>} />
          </Reveal>
          <Stagger className="mt-8 space-y-3">
            {steps.map((s) => (
              <StaggerItem key={s.n}>
                <div className="group flex gap-5 rounded-2xl border border-black/5 p-5 transition duration-300 hover:border-brand/20 hover:bg-brand-soft/60">
                  <span className="text-3xl font-extrabold text-brand/25 transition group-hover:text-brand">{s.n}</span>
                  <div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted">{s.text}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-8" delay={0.2}>
            <ButtonLink href="/book" arrow className="px-6 py-3">Start your booking</ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
