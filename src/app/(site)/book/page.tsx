import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Book a Stay",
  description: "Book boarding for your dog, cat, rabbit or hamster at BiggyBone PetHub in under two minutes.",
};

function WizardSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]" aria-busy="true">
      <div className="h-[560px] animate-pulse rounded-[2rem] bg-white" />
      <div className="h-[420px] animate-pulse rounded-[2rem] bg-ink/90" />
    </div>
  );
}

export default function BookPage() {
  return (
    <section className="container-x pb-10 pt-8">
      <div className="mb-10 flex flex-col items-center text-center">
        <Badge>Book online</Badge>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Book a stay <span className="text-muted">in 2 minutes</span>
        </h1>
        <p className="mt-3 max-w-lg text-muted">Pick your dates, tell us about your best friend, and we&apos;ll handle the rest.</p>
      </div>
      <Suspense fallback={<WizardSkeleton />}>
        <BookingWizard />
      </Suspense>
    </section>
  );
}
