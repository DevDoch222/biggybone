import { apiError } from "@/lib/api";
import { limitRequest } from "@/lib/rate-limit";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail, isFilled, makeRef } from "@/lib/validate";

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const limited = await limitRequest(request, "contact");
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const errors: Record<string, string> = {};
  if (!isFilled(body?.name, 2)) errors.name = "Please tell us your name.";
  if (!isEmail(body?.email)) errors.email = "Please enter a valid email.";
  if (!isFilled(body?.message, 10)) errors.message = "Message should be at least 10 characters.";
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  const ticket = makeRef("MSG");
  try {
    const { error } = await getServiceClient().from("messages").insert({
      ticket,
      name: str(body.name, 120),
      email: str(body.email, 200).toLowerCase(),
      phone: str(body.phone, 40) || null,
      topic: str(body.topic, 80) || null,
      message: str(body.message, 4000),
    });
    if (error) throw error;
    return Response.json({ ticket, message: "Thanks! We'll get back to you as soon as we can." });
  } catch (err) {
    return apiError(err, "We couldn't send your message. Please try again or WhatsApp us.");
  }
}
