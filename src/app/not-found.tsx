import Image from "next/image";
import { img } from "@/lib/images";
import { ButtonLink } from "@/components/ui/Button";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
    <section className="container-x flex flex-col items-center py-16 sm:py-24 text-center">
      <div className="relative size-48 overflow-hidden rounded-full bg-sand">
        <Image src={img.pugYellow} alt="A confused pug" fill sizes="192px" className="object-cover" />
      </div>
      <p className="mt-8 text-8xl font-extrabold tracking-tighter text-brand/20">404</p>
      <h1 className="mt-2 text-3xl font-semibold">This page went for a walk</h1>
      <p className="mt-2 text-muted">We sniffed everywhere but couldn&apos;t find it.</p>
      <div className="mt-8 flex gap-3">
        <ButtonLink href="/" arrow>Back home</ButtonLink>
        <ButtonLink href="/services" variant="outline">Our services</ButtonLink>
      </div>
    </section>
    </SiteChrome>
  );
}
