import type { Metadata } from "next";
import { img } from "@/lib/images";
import { PageHero } from "@/components/ui/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";
import { CTA } from "@/components/ui/CTA";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Dogs, cats, rabbits and hamsters: the pets we care for at BiggyBone PetHub.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        word="smiles"
        title="Pets we love"
        sub="Zoomies, naps, baths and cuddles: the kind of care every pet gets with us."
        image={img.fluffyRunning}
        crumb={[{ label: "Gallery" }]}
      />
      <section className="container-x py-14 sm:py-20">
        <GalleryGrid />
      </section>
      <CTA />
    </>
  );
}
