import "server-only";
import { NotConfiguredError } from "./supabase/env";

/** Consistent JSON error for route handlers; hides internals from the client. */
export function apiError(err: unknown, fallback = "Something went wrong. Please try again or WhatsApp us.") {
  if (err instanceof NotConfiguredError) {
    return Response.json(
      { error: "Online bookings are being set up. Please send us your request on WhatsApp for now.", offline: true },
      { status: 503 },
    );
  }
  console.error(err);
  return Response.json({ error: fallback }, { status: 500 });
}
