import {
  DEPOSIT_RATE,
  getRate,
  LONG_STAY_DISCOUNT,
  LONG_STAY_NIGHTS,
  MAX_PETS,
  type Food,
  type PetLine,
} from "./rates";

export const currency = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

export type BookingInput = {
  checkIn: string; // yyyy-mm-dd
  checkOut: string;
  food: Food;
  lines: PetLine[];
  /** Long-stay discount is for new clients. Unknown (undefined) is treated as new for estimates. */
  newClient?: boolean;
};

const DAY = 86_400_000;

export function nightsBetween(checkIn: string, checkOut: string) {
  const a = Date.parse(checkIn);
  const b = Date.parse(checkOut);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / DAY);
}

/** Drops unknown categories, merges duplicates and caps the total at MAX_PETS. */
export function cleanLines(raw: unknown): PetLine[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const l of raw) {
    if (!l || typeof l !== "object") continue;
    const { rateId, count } = l as Record<string, unknown>;
    if (typeof rateId !== "string" || !getRate(rateId)) continue;
    const n = Math.floor(Number(count));
    if (!Number.isFinite(n) || n < 1) continue;
    merged.set(rateId, (merged.get(rateId) ?? 0) + n);
  }
  const out: PetLine[] = [];
  let left = MAX_PETS;
  for (const [rateId, count] of merged) {
    const n = Math.min(count, left);
    if (n > 0) out.push({ rateId, count: n });
    left -= n;
  }
  return out;
}

/** Single source of truth for pricing: used by the booking UI and re-checked by the API. */
export function quote(input: BookingInput) {
  const nights = Math.max(0, nightsBetween(input.checkIn, input.checkOut));
  const food: Food = input.food === "own" ? "own" : "ours";
  const lines = cleanLines(input.lines).map((l) => {
    const rate = getRate(l.rateId)!;
    const unit = rate[food];
    return { ...l, rate, unit, amount: unit * nights * l.count };
  });
  const pets = lines.reduce((n, l) => n + l.count, 0);
  const subtotal = lines.reduce((n, l) => n + l.amount, 0);
  const longStay = nights > LONG_STAY_NIGHTS;
  const discount = longStay && input.newClient !== false ? Math.round(subtotal * LONG_STAY_DISCOUNT) : 0;
  const total = subtotal - discount;
  const deposit = Math.round(total * DEPOSIT_RATE);
  return { nights, food, lines, pets, subtotal, longStay, discount, total, deposit, balance: total - deposit };
}
