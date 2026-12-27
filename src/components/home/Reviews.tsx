import { Star } from "lucide-react";
import { getReviewSummary, type PublicReview } from "@/lib/reviews";
import { SectionHeading } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { SpeciesIcon } from "@/components/ui/SpeciesIcon";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export function Stars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span className="flex text-amber-400" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} ${n <= Math.round(value) ? "fill-current" : "fill-black/10 text-black/10"}`} />
      ))}
    </span>
  );
}

const date = (s: string) => new Date(s).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Lagos" });

function ReviewCard({ r }: { r: PublicReview }) {
  return (
    <article className="flex h-full flex-col rounded-[1.5rem] bg-white p-6">
      <Stars value={r.rating} />
      {r.comment ? (
        <blockquote className="mt-4 flex-1 leading-relaxed text-ink/80">“{r.comment}”</blockquote>
      ) : (
        <p className="mt-4 flex-1 text-sm italic text-muted">Rated {r.rating} out of 5</p>
      )}
      <div className="mt-6 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
          <SpeciesIcon species={r.species} className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold">{r.name}</p>
          <p className="text-xs text-muted">{r.pet}&apos;s stay · {date(r.created_at)}</p>
        </div>
      </div>
    </article>
  );
}

/** Real reviews left by customers after their stay. Nothing here is made up. */
export async function Reviews() {
  const { average, count, reviews } = await getReviewSummary();

  return (
    <section className="container-x py-16 sm:py-24">
      <Reveal>
        <SectionHeading badge="Customer reviews" title="What pet parents say" />
      </Reveal>
      {count === 0 ? (
        <Reveal delay={0.1} className="mx-auto mt-10 max-w-xl rounded-[1.75rem] bg-white p-8 text-center">
          <div className="flex justify-center" aria-hidden><Stars value={0} className="size-6" /></div>
          <p className="mt-4 font-semibold">No reviews yet</p>
          <p className="mt-1 text-sm text-muted">Reviews here come only from customers after their pet&apos;s stay. Stayed with us? We&apos;d love to hear how it went.</p>
          <ButtonLink href="/review" variant="outline" className="mt-6">Review your stay</ButtonLink>
        </Reveal>
      ) : (
        <>
          <Reveal delay={0.1} className="mt-8 flex flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold tracking-tight">{average.toFixed(1)}</span>
              <Stars value={average} className="size-6" />
            </div>
            <p className="text-sm text-muted">From {count} customer review{count === 1 ? "" : "s"}</p>
          </Reveal>
          <Stagger className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <StaggerItem key={r.id} className="h-full">
                <ReviewCard r={r} />
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-8 text-center">
            <ButtonLink href="/review" variant="outline">Review your stay</ButtonLink>
          </div>
        </>
      )}
    </section>
  );
}
