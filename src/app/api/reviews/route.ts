import { revalidateTag } from "next/cache";
import { apiError } from "@/lib/api";
import { limitRequest } from "@/lib/rate-limit";
import { canReview, lagosToday, publicName } from "@/lib/reviews";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail } from "@/lib/validate";

/**
 * A customer reviews their own stay. They prove it's theirs with the booking
 * reference + the email they booked with. One review per booking, only after the stay.
 */
export async function POST(request: Request) {
  const limited = await limitRequest(request, "review");
  if (limited) return limited;

  const b = await request.json().catch(() => null);
  const ref = typeof b?.ref === "string" ? b.ref.trim().toUpperCase().slice(0, 20) : "";
  const email = isEmail(b?.email) ? b.email.trim().toLowerCase() : "";
  const rating = Number(b?.rating);
  const comment = typeof b?.comment === "string" ? b.comment.trim().slice(0, 1000) : "";

  const errors: Record<string, string> = {};
  if (!ref) errors.ref = "Enter your booking reference.";
  if (!email) errors.email = "Enter the email you booked with.";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Choose a rating from 1 to 5 stars.";
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  try {
    const db = getServiceClient();
    const { data: booking, error } = await db
      .from("bookings")
      .select("id, status, check_out, pet_name, owner_name, species")
      .eq("ref", ref)
      .eq("email", email)
      .maybeSingle();
    if (error) throw error;
    if (!booking) {
      return Response.json({ error: "We couldn't find a booking with that reference and email." }, { status: 404 });
    }
    if (!canReview(booking, lagosToday())) {
      return Response.json(
        { error: booking.status === "cancelled" ? "This booking was cancelled, so it can't be reviewed." : "You can leave a review once your pet's stay has ended." },
        { status: 409 },
      );
    }

    const { error: insertError } = await db.from("reviews").insert({
      booking_id: booking.id,
      rating,
      comment: comment || null,
      name: publicName(booking.owner_name),
      pet: String(booking.pet_name).slice(0, 80),
      species: booking.species,
    });
    if (insertError) {
      if (insertError.code === "23505") {
        return Response.json({ error: "You've already reviewed this stay. Thank you!" }, { status: 409 });
      }
      throw insertError;
    }
    revalidateTag("reviews", "max");
    return Response.json({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
