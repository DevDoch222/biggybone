import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "./supabase/public";
export { lagosToday } from "@/components/admin/format";

export type PublicReview = {
  id: string;
  rating: number;
  comment: string | null;
  name: string;
  pet: string;
  species: string;
  created_at: string;
};

export type ReviewSummary = { average: number; count: number; reviews: PublicReview[] };

const empty: ReviewSummary = { average: 0, count: 0, reviews: [] };

/**
 * Reviews customers left after their stay (newest first), plus the real average rating.
 * Cached and tagged "reviews": new reviews call revalidateTag, admin hide/show calls updateTag.
 */
export async function getReviewSummary(): Promise<ReviewSummary> {
  "use cache";
  cacheTag("reviews");
  cacheLife("hours");

  const db = getPublicClient();
  if (!db) return empty;
  const { data, error } = await db
    .from("reviews")
    .select("id, rating, comment, name, pet, species, created_at")
    .eq("hidden", false)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) {
    console.error("getReviewSummary failed:", error.message);
    return empty;
  }
  const all = data as PublicReview[];
  if (all.length === 0) return empty;
  const average = all.reduce((s, r) => s + r.rating, 0) / all.length;
  return { average: Math.round(average * 10) / 10, count: all.length, reviews: all };
}

/** "Ada Okafor" → "Ada O." so full names aren't published. */
export function publicName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Customer";
  const first = parts[0].slice(0, 30);
  return parts.length > 1 ? `${first} ${parts[parts.length - 1][0].toUpperCase()}.` : first;
}

/** A stay can be reviewed once it has ended (or staff marked it checked out). */
export function canReview(b: { status: string; check_out: string }, today: string) {
  if (b.status === "checked_out") return true;
  return (b.status === "confirmed" || b.status === "checked_in") && b.check_out <= today;
}
