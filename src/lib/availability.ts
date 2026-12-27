import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getRate, speciesInfo, speciesList, type PetLine, type Species } from "./rates";

const ACTIVE = ["pending", "confirmed", "checked_in"];
const DAY = 86_400_000;

const isoNights = (from: string, toExclusive: string) => {
  const out: string[] = [];
  for (let t = Date.parse(from); t < Date.parse(toExclusive); t += DAY) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
};

type Row = { check_in: string; check_out: string; pets: number; species: string; pet_lines: { rateId: string; count: number }[] | null };

/** Pets per species in one booking (falls back to the species column for older rows). */
function perSpecies(b: Pick<Row, "pets" | "species" | "pet_lines">): Partial<Record<Species, number>> {
  const out: Partial<Record<Species, number>> = {};
  if (b.pet_lines?.length) {
    for (const l of b.pet_lines) {
      const sp = getRate(l.rateId)?.species;
      if (sp) out[sp] = (out[sp] ?? 0) + l.count;
    }
  } else if (b.species in speciesInfo) {
    out[b.species as Species] = b.pets;
  }
  return out;
}

/**
 * Checks every night of the stay against each species' capacity (speciesInfo.capacity),
 * counting pets in pending/confirmed/checked-in bookings. Species without a capacity are not limited.
 */
export async function checkAvailability(
  db: SupabaseClient,
  r: { checkIn: string; checkOut: string; lines: PetLine[] },
): Promise<{ ok: true } | { ok: false; date: string; species: Species }> {
  const wanted: Partial<Record<Species, number>> = {};
  for (const l of r.lines) {
    const sp = getRate(l.rateId)?.species;
    if (sp) wanted[sp] = (wanted[sp] ?? 0) + l.count;
  }
  const limited = (Object.keys(wanted) as Species[]).filter((s) => speciesInfo[s].capacity !== null);
  if (limited.length === 0) return { ok: true };

  const nights = isoNights(r.checkIn, r.checkOut);
  const { data, error } = await db
    .from("bookings")
    .select("check_in, check_out, pets, species, pet_lines")
    .in("status", ACTIVE)
    .lte("check_in", nights[nights.length - 1])
    .gt("check_out", nights[0]);
  if (error) throw error;

  for (const d of nights) {
    const used: Partial<Record<Species, number>> = {};
    for (const b of (data ?? []) as Row[]) {
      if (!(b.check_in <= d && b.check_out > d)) continue;
      for (const [sp, n] of Object.entries(perSpecies(b))) used[sp as Species] = (used[sp as Species] ?? 0) + n;
    }
    for (const sp of limited) {
      if ((used[sp] ?? 0) + (wanted[sp] ?? 0) > speciesInfo[sp].capacity!) return { ok: false, date: d, species: sp };
    }
  }
  return { ok: true };
}

/** Pets staying on a given night, per species. Used by the dashboard. */
export async function occupancyOn(db: SupabaseClient, date: string): Promise<Record<Species, number>> {
  const { data, error } = await db
    .from("bookings")
    .select("check_in, check_out, pets, species, pet_lines")
    .in("status", ACTIVE)
    .lte("check_in", date)
    .gt("check_out", date);
  if (error) throw error;
  const map = Object.fromEntries(speciesList.map((s) => [s, 0])) as Record<Species, number>;
  for (const b of (data ?? []) as Row[]) {
    for (const [sp, n] of Object.entries(perSpecies(b))) map[sp as Species] += n;
  }
  return map;
}
