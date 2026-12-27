import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Star } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import { ReviewVisibility } from "@/components/admin/Controls";
import { Card, Empty, PageHeader, Skeleton } from "@/components/admin/ui";
import { dateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Reviews" };

type Row = {
  id: string;
  rating: number;
  comment: string | null;
  name: string;
  pet: string;
  hidden: boolean;
  created_at: string;
  booking: { id: string; ref: string; owner_name: string } | null;
};

function Stars({ n }: { n: number }) {
  return (
    <span className="flex text-amber-400" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`size-4 ${i <= n ? "fill-current" : "fill-black/10 text-black/10"}`} />)}
    </span>
  );
}

async function ReviewList() {
  await requireStaff();
  const { data, error } = await getServiceClient()
    .from("reviews")
    .select("id, rating, comment, name, pet, hidden, created_at, booking:bookings(id, ref, owner_name)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  const rows = (data ?? []) as unknown as Row[];
  const shown = rows.filter((r) => !r.hidden);
  const avg = shown.length ? shown.reduce((s, r) => s + r.rating, 0) / shown.length : 0;

  return (
    <>
      <PageHeader
        title="Reviews"
        sub={
          shown.length
            ? `${avg.toFixed(1)} average from ${shown.length} review${shown.length === 1 ? "" : "s"} on the website. Customers can review once their stay has ended.`
            : "Customers can review once their stay has ended. Send the “Thank-you after pickup” WhatsApp message from a booking: it includes the review link."
        }
      />
      <Card>
        {rows.length === 0 ? (
          <Empty Icon={Star} title="No reviews yet" text="Reviews appear here as soon as customers leave them." />
        ) : (
          <ul className="divide-y divide-black/5">
            {rows.map((r) => (
              <li key={r.id} className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start ${r.hidden ? "bg-black/[0.02]" : ""}`}>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars n={r.rating} />
                    {r.hidden && <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted">Hidden</span>}
                  </div>
                  <p className={`text-sm ${r.comment ? "text-ink/85" : "italic text-muted"}`}>{r.comment ?? "No comment, rating only."}</p>
                  <p className="text-xs text-muted">
                    Shown as <strong className="text-ink">{r.name}</strong> · {r.pet} · {dateTime(r.created_at)}
                    {r.booking && (
                      <>
                        {" · "}
                        <Link href={`/admin/bookings/${r.booking.id}`} className="font-medium text-brand hover:underline">{r.booking.ref}</Link>
                        {" "}({r.booking.owner_name})
                      </>
                    )}
                  </p>
                </div>
                <ReviewVisibility id={r.id} hidden={r.hidden} />
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="mt-4 text-xs text-muted">
        Hide a review only if it&apos;s abusive, spam or shares personal details. Hidden reviews don&apos;t count towards the rating on the website.
      </p>
    </>
  );
}

export default function ReviewsPage() {
  return <Suspense fallback={<Skeleton />}><ReviewList /></Suspense>;
}
