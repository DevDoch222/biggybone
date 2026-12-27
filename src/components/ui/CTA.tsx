import Image from "next/image";
import { img } from "@/lib/images";
import { site } from "@/lib/data";
import { ButtonLink } from "./Button";
import { Reveal } from "./motion";

export function CTA() {
  return (
    <section className="container-x pt-16 sm:pt-24">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-blush px-5 py-12 sm:px-12 sm:py-16 lg:py-20">
          <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 md:block">
            <Image src={img.corgiPuppy} alt="" fill sizes="50vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-blush via-blush/40 to-transparent" />
          </div>
          <p aria-hidden className="pointer-events-none absolute -bottom-10 left-4 -z-10 select-none text-[9rem] font-extrabold leading-none tracking-tighter text-white/40 sm:text-[12rem]">
            stay
          </p>
          <div className="max-w-lg">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-5xl">
              Going away? <span className="text-brand">We&apos;ve got them.</span>
            </h2>
            <p className="mt-4 text-ink/70">
              Book in two minutes and send it to us on WhatsApp, or call us at{" "}
              <a href={site.phoneHref} className="whitespace-nowrap font-semibold text-ink underline decoration-brand/40 underline-offset-4 hover:text-brand">{site.phone}</a>{" "}
              and we&apos;ll set everything up.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/book" arrow className="px-6 py-3">Book a Stay</ButtonLink>
              <ButtonLink href="/contact" variant="light" className="px-6 py-3">Schedule a tour</ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
