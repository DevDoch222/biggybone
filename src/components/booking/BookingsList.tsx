"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Loader2, Star, Trash2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useBookings, type SavedBooking } from "@/lib/bookings-store";
import { currency } from "@/lib/pricing";
import { bookingMessageForBusiness } from "@/lib/whatsapp";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SpeciesIcon } from "@/components/ui/SpeciesIcon";
import { DEPOSIT_RATE } from "@/lib/rates";
import type { BookingSummary } from "@/lib/whatsapp";

const fmt = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const statusStyle = {
  pending: ["Awaiting confirmation", "bg-amber-50 text-amber-700"],
  confirmed: ["Confirmed", "bg-emerald-50 text-emerald-700"],
  cancelled: ["Cancelled", "bg-black/5 text-muted"],
} as const;

const lagosToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

const labelOf = (b: SavedBooking) => b.label ?? `${b.suiteName ?? "Boarding"} · ${b.pets} pet${b.pets > 1 ? "s" : ""}`;

const toSummary = (b: SavedBooking): BookingSummary => ({
  ref: b.ref,
  checkIn: b.checkIn,
  checkOut: b.checkOut,
  pets: labelOf(b),
  petName: b.petName,
  breed: b.breed,
  ownerName: b.ownerName,
  phone: b.phone ?? "",
  total: b.total,
  deposit: b.deposit ?? Math.round(b.total * DEPOSIT_RATE),
  discount: b.discount,
  extras: b.extras,
  notes: b.notes,
});

export function BookingsList() {
  const { bookings, cancel, remove } = useBookings();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<{ ref: string; msg: string } | null>(null);

  async function doCancel(b: SavedBooking) {
    setBusy(b.ref);
    setError(null);
    try {
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: b.ref, email: b.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Couldn't cancel. Please WhatsApp us.");
      cancel(b.ref);
      setConfirming(null);
    } catch (e) {
      setError({ ref: b.ref, msg: e instanceof Error ? e.message : "Couldn't cancel." });
    } finally {
      setBusy(null);
    }
  }

  if (bookings.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center rounded-[2rem] bg-white px-6 py-20 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-brand"><CalendarDays className="size-7" /></span>
        <h2 className="mt-5 text-xl font-semibold">No bookings yet</h2>
        <p className="mt-1 text-muted">Your upcoming stays will appear here.</p>
        <Link href="/book" className={buttonClass("brand", "mt-6")}>Book a stay</Link>
      </motion.div>
    );
  }

  // Only read the clock once there are saved bookings (never during the server prerender).
  const today = lagosToday();

  return (
    <ul className="space-y-3">
      <AnimatePresence initial={false}>
        {bookings.map((b) => {
          const cancelled = b.status === "cancelled";
          const ended = !cancelled && b.checkOut <= today;
          const [label, style] = statusStyle[b.status] ?? statusStyle.pending;
          return (
            <motion.li
              key={b.ref}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -40 }}
              className={`rounded-[1.5rem] bg-white p-5 ${cancelled ? "opacity-60" : ""}`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><SpeciesIcon species={b.species} className="size-7" /></span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{b.petName}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style}`}>{label}</span>
                    <span className="text-xs text-muted">#{b.ref}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {labelOf(b)} · {fmt(b.checkIn)} → {fmt(b.checkOut)}
                  </p>
                </div>
                <p className="text-xl font-bold text-brand sm:text-right">
                  {currency(b.total)}
                  {b.deposit !== undefined && !cancelled && (
                    <span className="block text-xs font-medium text-muted">Deposit {currency(b.deposit)}</span>
                  )}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-black/5 pt-4">
                {!cancelled && (
                  <WhatsAppButton size="sm" text={bookingMessageForBusiness(toSummary(b))}>
                    {b.status === "pending" ? "Confirm on WhatsApp" : "Message us"}
                  </WhatsAppButton>
                )}
                {ended && (
                  <Link href={`/review?ref=${encodeURIComponent(b.ref)}`} className={buttonClass("brand", "px-4 py-2 text-xs")}>
                    <Star className="size-3.5" /> Review your stay
                  </Link>
                )}
                {!cancelled && !ended &&
                  (confirming === b.ref ? (
                    <>
                      <button disabled={busy === b.ref} onClick={() => doCancel(b)} className={buttonClass("brand", "px-4 py-2 text-xs")}>
                        {busy === b.ref && <Loader2 className="size-3.5 animate-spin" />} Yes, cancel
                      </button>
                      <button onClick={() => setConfirming(null)} className={buttonClass("outline", "px-4 py-2 text-xs")}>Keep</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirming(b.ref)} className={buttonClass("outline", "px-4 py-2 text-xs")}>
                      <XCircle className="size-3.5" /> Cancel booking
                    </button>
                  ))}
                {cancelled && (
                  <button onClick={() => remove(b.ref)} className={buttonClass("outline", "px-4 py-2 text-xs")} aria-label={`Remove booking ${b.ref}`}>
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                )}
              </div>
              {error?.ref === b.ref && <p role="alert" className="mt-2 text-xs text-red-600">{error.msg}</p>}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
