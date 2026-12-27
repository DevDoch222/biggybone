import "server-only";
import { createHash } from "crypto";
import { NotConfiguredError } from "./supabase/env";
import { getServiceClient } from "./supabase/service";

/**
 * Limits per bucket: at most `limit` requests per `window` seconds for each client.
 * Generous enough for real customers (typos, retries), tight enough to stop spam and brute force.
 */
export const LIMITS = {
  booking: { limit: 6, window: 10 * 60 }, // 6 bookings / 10 min / IP
  cancel: { limit: 10, window: 10 * 60 },
  order: { limit: 6, window: 10 * 60 },
  contact: { limit: 4, window: 10 * 60 },
  review: { limit: 8, window: 10 * 60 },
  newsletter: { limit: 5, window: 60 * 60 },
  loginIp: { limit: 10, window: 15 * 60 }, // admin sign-in attempts per IP
  loginEmail: { limit: 5, window: 15 * 60 }, // ...and per account, so one inbox can't be guessed from many IPs
} as const;

export type Bucket = keyof typeof LIMITS;
export type LimitResult = { ok: true } | { ok: false; retryAfter: number };

/** The visitor's IP. On Vercel, x-forwarded-for is set by the platform (first entry = client). */
export function clientIp(h: Headers) {
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** We only store a hash of the identifier (IP or email), never the raw value. */
const hash = (s: string) => createHash("sha256").update(`biggybone:${s}`).digest("base64url").slice(0, 32);

/**
 * Counts one hit for `id` in `bucket`. Fails open: if the database is unreachable or not set up,
 * the request is allowed (the endpoint itself will report the outage).
 */
export async function rateLimit(bucket: Bucket, id: string): Promise<LimitResult> {
  const { limit, window } = LIMITS[bucket];
  try {
    const { data, error } = await getServiceClient().rpc("hit_rate_limit", {
      p_key: `${bucket}:${hash(id)}`,
      p_limit: limit,
      p_window_seconds: window,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return row?.allowed === false ? { ok: false, retryAfter: Number(row.retry_after) || window } : { ok: true };
  } catch (err) {
    if (!(err instanceof NotConfiguredError)) console.error("rate limit check failed:", err);
    return { ok: true };
  }
}

/** "about 3 minutes" / "a few seconds" */
export function waitText(seconds: number) {
  if (seconds < 60) return "a few seconds";
  const m = Math.ceil(seconds / 60);
  return m === 1 ? "a minute" : `${m} minutes`;
}

/** 429 response with a friendly message and a Retry-After header. */
export function tooManyRequests(retryAfter: number) {
  return Response.json(
    { error: `Too many attempts. Please wait ${waitText(retryAfter)} and try again, or WhatsApp us.`, rateLimited: true },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

/** Rate-limits a route handler request by client IP; returns a 429 Response when over the limit. */
export async function limitRequest(request: Request, bucket: Bucket): Promise<Response | null> {
  const r = await rateLimit(bucket, clientIp(request.headers));
  return r.ok ? null : tooManyRequests(r.retryAfter);
}
