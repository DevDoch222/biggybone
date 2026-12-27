import type { Metadata } from "next";
import Image from "next/image";
import { HeartHandshake, ShieldCheck, Video } from "lucide-react";
import { team, values } from "@/lib/data";
import { img } from "@/lib/images";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/Badge";
import { Stats } from "@/components/home/Stats";
import { TrustRow } from "@/components/home/TrustRow";
import { CTA } from "@/components/ui/CTA";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "About us",
  description: "Meet the pet-obsessed team behind BiggyBone PetHub and learn why pet parents trust us.",
};

const valueIcons = [ShieldCheck, HeartHandshake, Video];

const initials = (name: string) => name.split(/\s+/).slice(-1)[0][0] + name.split(/\s+/)[0][0];

export default function AboutPage() {
  return (
    <>
      <PageHero
        word="family"
        title="Pet people, through and through"
        sub="BiggyBone started with a boy, his first dog Max, and a lifelong love for animals."
        image={img.familyWithDog}
        crumb={[{ label: "About" }]}
      />

      <section className="container-x grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2">
        <Reveal>
          <SectionHeading align="left" badge="Our story" title={<>From one dog named Max <span className="text-muted">to a full pet hub</span></>} />
          <div className="mt-6 space-y-4 text-ink/75">
            <p>
              BiggyBone began when our founder, Utere David Olanrewaju, was a child and was gifted his first dog, Max. He fell in love with animals from that moment on.
            </p>
            <p>
              That love grew into dog breeding, and now into BiggyBone PetHub: a boarding facility where pets are cared for the way he cared for Max.
            </p>
            <p>
              Today we are a full pet hub in Ikosi-Ketu, Lagos: boarding for dogs, cats, rabbits and hamsters in separate, species-appropriate spaces, plus grooming, health care, nutrition, training, mating and pick up & drop off.
            </p>
            <p>The mission hasn&apos;t changed: treat every pet the way David treated Max: like family.</p>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
            <Image src={img.beagle} alt="A happy dog at BiggyBone" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 -left-4 w-44 animate-float rounded-3xl bg-white p-2.5 shadow-xl sm:-left-8">
            <div className="relative aspect-square overflow-hidden rounded-2xl">
              <Image src={img.dogAndCat} alt="" fill sizes="176px" className="object-cover" />
            </div>
            <p className="px-1 pt-2 text-xs font-semibold">Dogs, cats & small pets welcome</p>
          </div>
        </Reveal>
      </section>

      <Stats />

      <section className="container-x py-16 sm:py-24">
        <Reveal>
          <SectionHeading badge="What we believe" title="Our promise to you" />
        </Reveal>
        <Stagger className="mt-12 grid gap-4 md:grid-cols-3">
          {values.map((v, i) => {
            const Icon = valueIcons[i];
            return (
              <StaggerItem key={v.title}>
                <div className="group h-full rounded-[1.75rem] bg-white p-8 transition duration-500 hover:-translate-y-1 hover:bg-ink hover:text-white">
                  <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                    <Icon className="size-7" />
                  </span>
                  <h3 className="mt-6 text-xl font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm text-muted transition group-hover:text-white/70">{v.text}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <section className="container-x">
        <Reveal>
          <SectionHeading badge="The pack" title="Meet the humans" sub="The family behind BiggyBone, caring for every pet like one of our own." />
        </Reveal>
        <Stagger className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {team.map((m) => (
            <StaggerItem key={m.name}>
              <figure className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-sand">
                  {m.image ? (
                    <Image src={m.image} alt={m.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover grayscale-[30%] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                  ) : (
                    <span aria-hidden className="grid size-full place-items-center bg-brand-soft text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
                      {initials(m.name)}
                    </span>
                  )}
                </div>
                <figcaption className="mt-3 px-1">
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-sm text-muted">{m.role}</p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <div className="pt-20">
        <TrustRow />
      </div>
      <CTA />
    </>
  );
}
