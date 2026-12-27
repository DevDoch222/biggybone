import type { Metadata } from "next";
import { img } from "@/lib/images";
import { PageHero } from "@/components/ui/PageHero";
import { FAQList } from "@/components/ui/FAQ";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about pricing, deposits, admission requirements and boarding at BiggyBone PetHub.",
};

export default function FAQPage() {
  return (
    <>
      <PageHero word="faq" title="Frequently asked questions" sub="Everything you need to know before your pet's first stay." image={img.dogReading} crumb={[{ label: "FAQ" }]} />
      <section className="container-x mx-auto max-w-3xl py-14 sm:py-20">
        <Reveal>
          <FAQList />
        </Reveal>
        <Reveal delay={0.1} className="mt-12 rounded-[1.75rem] bg-white p-8 text-center">
          <h2 className="text-xl font-semibold">Still have a question?</h2>
          <p className="mt-2 text-muted">Our team is happy to help. Real humans, real fast.</p>
          <div className="mt-6 flex justify-center gap-3">
            <ButtonLink href="/contact" arrow>Contact us</ButtonLink>
            <ButtonLink href="/book" variant="outline">Book a stay</ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
