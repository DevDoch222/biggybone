import type { SupabaseClient } from "@supabase/supabase-js";
import { limitRequest } from "@/lib/rate-limit";
import { apiError } from "@/lib/api";
import { checkAvailability } from "@/lib/availability";
import { cleanLines, nightsBetween, quote } from "@/lib/pricing";
import { extras, speciesInfo, speciesOfLines } from "@/lib/rates";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail, isFilled, isISODate, isPhone, makeRef } from "@/lib/validate";

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** A client is "new" if they have no earlier, non-cancelled booking under the same email or phone. */
async function isNewClient(db: SupabaseClient, email: string, phone: string) {
  const digits = phone.replace(/\D/g, "");
  const local = digits.slice(-10);
  // Values are double-quoted so commas/parentheses can't alter the PostgREST filter.
  const quoted = (v: string) => `"${v.replace(/["\\]/g, "")}"`;
  const variants = [...new Set([phone, digits, `0${local}`, `+234${local}`, `234${local}`])].map(quoted).join(",");
  const { count, error } = await db
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .neq("status", "cancelled")
    .or(`email.eq.${quoted(email)},phone.in.(${variants})`);
  if (error) throw error;
  return (count ?? 0) === 0;
}

export async function POST(request: Request) {
  const limited = await limitRequest(request, "booking");
  if (limited) return limited;

  const b = await request.json().catch(() => null);
  if (!b || typeof b !== "object") return Response.json({ error: "Invalid request" }, { status: 400 });

  const errors: Record<string, string> = {};
  const lines = cleanLines(b.lines);
  if (lines.length === 0) errors.lines = "Add at least one pet.";
  if (!isISODate(b.checkIn)) errors.checkIn = "Choose a check-in date.";
  if (!isISODate(b.checkOut)) errors.checkOut = "Choose a check-out date.";
  if (isISODate(b.checkIn) && isISODate(b.checkOut)) {
    const n = nightsBetween(b.checkIn, b.checkOut);
    if (n < 1) errors.checkOut = "Check-out must be after check-in.";
    if (n > 60) errors.checkOut = "For stays longer than 60 nights, please contact us.";
  }
  if (!isFilled(b.petName)) errors.petName = "Pet name is required.";
  if (!isFilled(b.ownerName, 2)) errors.ownerName = "Your name is required.";
  if (!isEmail(b.email)) errors.email = "Valid email required.";
  if (!isPhone(b.phone)) errors.phone = "Valid phone required.";
  if (b.vaccinated !== true) errors.vaccinated = "Please confirm your pet meets the admission requirements.";
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  const email = str(b.email, 200).toLowerCase();
  const phone = str(b.phone, 40);
  const food = b.food === "own" ? "own" : "ours";
  const chosenExtras = Array.isArray(b.extras) ? extras.filter((e) => b.extras.includes(e.id)).map((e) => e.id) : [];
  const species = speciesOfLines(lines);

  try {
    const db = getServiceClient();

    const free = await checkAvailability(db, { checkIn: b.checkIn, checkOut: b.checkOut, lines });
    if (!free.ok) {
      const d = new Date(free.date + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      return Response.json(
        { errors: { checkIn: `Sorry, we're fully booked for ${speciesInfo[free.species].plural.toLowerCase()} on ${d}. Try other dates or WhatsApp us.` } },
        { status: 422 },
      );
    }

    // Recalculate on the server; never trust a client-side total.
    const q = quote({ checkIn: b.checkIn, checkOut: b.checkOut, food, lines, newClient: await isNewClient(db, email, phone) });

    const row = {
      service: "boarding",
      suite_id: null,
      check_in: b.checkIn,
      check_out: b.checkOut,
      pets: q.pets,
      pet_lines: q.lines.map((l) => ({ rateId: l.rateId, count: l.count, unit: l.unit })),
      food,
      pet_name: str(b.petName, 120),
      species,
      breed: str(b.breed, 120) || null,
      age: str(b.age, 60) || null,
      size: null,
      notes: str(b.notes, 2000) || null,
      owner_name: str(b.ownerName, 120),
      email,
      phone,
      add_ons: chosenExtras,
      total: q.total,
      discount: q.discount,
      deposit: q.deposit,
    };

    // Retry once in the (very unlikely) event of a reference collision.
    for (let attempt = 0; attempt < 2; attempt++) {
      const ref = makeRef("BB");
      const { data, error } = await db.from("bookings").insert({ ...row, ref }).select("ref, total, deposit, discount, created_at").single();
      if (!error) {
        return Response.json(
          { ref: data.ref, total: data.total, deposit: data.deposit, discount: data.discount, createdAt: data.created_at, species },
          { status: 201 },
        );
      }
      if (error.code !== "23505") throw error;
    }
    throw new Error("Could not allocate booking reference");
  } catch (err) {
    return apiError(err, "We couldn't save your booking. Please try again or WhatsApp us.");
  }
}
