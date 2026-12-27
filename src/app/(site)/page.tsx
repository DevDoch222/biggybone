import { Hero } from "@/components/home/Hero";
import { ServiceCategories } from "@/components/home/ServiceCategories";
import { TrustRow } from "@/components/home/TrustRow";
import { PromoCards } from "@/components/home/PromoCards";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PricingPreview } from "@/components/home/PricingPreview";
import { Stats } from "@/components/home/Stats";
import { Reviews } from "@/components/home/Reviews";
import { getReviewSummary } from "@/lib/reviews";
import { ShopTeaser } from "@/components/home/ShopTeaser";
import { Suspense } from "react";
import { FAQList } from "@/components/ui/FAQ";
import { SectionHeading } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { CTA } from "@/components/ui/CTA";
import { Reveal } from "@/components/ui/motion";

export default async function HomePage() {
  const { average, count } = await getReviewSummary();
  return (
    <>
      <Hero rating={{ average, count }} />
      <ServiceCategories />
      <TrustRow />
      <PromoCards />
      <HowItWorks />
      <PricingPreview />
      <Suspense fallback={null}>
        <ShopTeaser />
      </Suspense>
      <Stats />
      <Reviews />
      <section className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionHeading align="left" badge="Good questions" title="Everything you're wondering" sub="Still curious? Send us a message or WhatsApp us and we'll get back to you." />
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/faq" variant="outline" arrow>All FAQs</ButtonLink>
            <ButtonLink href="/contact" variant="dark">Ask us anything</ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <FAQList limit={5} />
        </Reveal>
      </section>
      <CTA />
    </>
  );
}
