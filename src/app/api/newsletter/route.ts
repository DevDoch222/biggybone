import { apiError } from "@/lib/api";
import { limitRequest } from "@/lib/rate-limit";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const limited = await limitRequest(request, "newsletter");
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  if (!isEmail(body?.email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  try {
    const { error } = await getServiceClient()
      .from("subscribers")
      .upsert({ email: body.email.trim().toLowerCase() }, { onConflict: "email", ignoreDuplicates: true });
    if (error) throw error;
    return Response.json({ message: "You're on the list! Look out for tail-wagging news and offers." });
  } catch (err) {
    return apiError(err, "We couldn't sign you up just now. Please try again.");
  }
}
