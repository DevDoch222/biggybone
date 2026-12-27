import { SectionHeading } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { RateTables } from "@/components/pricing/RateTables";
import { Reveal } from "@/components/ui/motion";

export function PricingPreview() {
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <SectionHeading
            align="left"
            badge="Pricing"
            title="Simple daily rates"
            sub="Per pet, per 24 hours. Bring your pet's own food and pay less."
          />
        </Reveal>
        <Reveal delay={0.1}>
          <ButtonLink href="/pricing" variant="outline" arrow>Size guide & terms</ButtonLink>
        </Reveal>
      </div>
      <div className="mt-12">
        <RateTables />
      </div>
    </section>
  );
}
