import { apiError } from "@/lib/api";
import { limitRequest } from "@/lib/rate-limit";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail } from "@/lib/validate";

/** Lets a customer cancel their own booking with its reference + the email used. */
export async function POST(request: Request) {
  const limited = await limitRequest(request, "cancel");
  if (limited) return limited;

  const b = await request.json().catch(() => null);
  const ref = typeof b?.ref === "string" ? b.ref.trim().toUpperCase() : "";
  if (!ref || !isEmail(b?.email)) return Response.json({ error: "Booking reference and email are required." }, { status: 400 });

  try {
    const { data, error } = await getServiceClient()
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("ref", ref)
      .eq("email", b.email.trim().toLowerCase())
      .in("status", ["pending", "confirmed"])
      .select("ref")
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return Response.json(
        { error: "We couldn't cancel this booking online. It may have started already. Please WhatsApp us." },
        { status: 409 },
      );
    }
    return Response.json({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
