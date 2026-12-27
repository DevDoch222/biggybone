import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { ReviewForm } from "@/components/reviews/ReviewForm";

export const metadata: Metadata = {
  title: "Review your stay",
  description: "Tell other pet parents how your pet's stay at BiggyBone PetHub went.",
};

export default function ReviewPage() {
  return (
    <section className="container-x mx-auto max-w-2xl pb-10 pt-8">
      <Badge>Your feedback</Badge>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">Review your stay</h1>
      <p className="mb-8 mt-2 text-muted">
        Reviews come only from customers whose pets have stayed with us. You can leave one once the stay has ended.
      </p>
      <Suspense fallback={<div className="h-[420px] animate-pulse rounded-[1.75rem] bg-white" />}>
        <ReviewForm />
      </Suspense>
    </section>
  );
}
