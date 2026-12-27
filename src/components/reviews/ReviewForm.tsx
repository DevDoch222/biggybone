"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { buttonClass } from "@/components/ui/Button";
import { Field } from "@/components/ContactForm";
import { useBookings } from "@/lib/bookings-store";

type Errors = Partial<Record<"ref" | "email" | "rating", string>>;
const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm() {
  const id = useId();
  const params = useSearchParams();
  const { bookings } = useBookings();
  const initialRef = (params.get("ref") ?? "").toUpperCase();
  const saved = bookings.find((b) => b.ref === initialRef);

  const [ref, setRef] = useState(initialRef);
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState("");

  // Email from a booking saved on this device, unless the customer typed one.
  const emailValue = email || saved?.email || "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref, email: emailValue, rating, comment }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422) {
        setErrors(data.errors ?? {});
        setStatus("idle");
        return;
      }
      if (!res.ok) throw new Error(data.error);
      setStatus("sent");
    } catch (err) {
      setServerError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  const shown = hover || rating;

  return (
    <div className="rounded-[1.75rem] bg-white p-6 sm:p-10">
      <AnimatePresence mode="wait">
        {status === "sent" ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-12 text-center">
            <CheckCircle2 className="size-16 text-emerald-500" />
            <h2 className="mt-5 text-2xl font-semibold">Thank you!</h2>
            <p className="mt-2 max-w-sm text-muted">Your review helps other pet parents choose with confidence.</p>
            <Link href="/" className={buttonClass("outline", "mt-8")}>Back to home</Link>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate className="grid gap-5">
            <fieldset>
              <legend className="mb-2 block text-sm font-medium">How was your pet&apos;s stay?</legend>
              <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    aria-pressed={rating === n}
                    onClick={() => {
                      setRating(n);
                      setErrors((er) => ({ ...er, rating: undefined }));
                    }}
                    onMouseEnter={() => setHover(n)}
                    className="rounded-lg p-1 transition hover:scale-110"
                  >
                    <Star className={`size-9 ${n <= shown ? "fill-amber-400 text-amber-400" : "text-black/15"}`} />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium text-muted">{words[shown]}</span>
              </div>
              {errors.rating && <p className="mt-1 text-xs text-red-600">{errors.rating}</p>}
            </fieldset>

            <Field label="Tell others about it (optional)" id={`${id}-comment`}>
              <textarea
                id={`${id}-comment`}
                rows={4}
                maxLength={1000}
                className="input resize-none"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How did your pet get on? How was the care and communication?"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Booking reference" id={`${id}-ref`} error={errors.ref}>
                <input
                  id={`${id}-ref`}
                  className="input uppercase"
                  value={ref}
                  onChange={(e) => {
                    setRef(e.target.value.toUpperCase());
                    setErrors((er) => ({ ...er, ref: undefined }));
                  }}
                  placeholder="e.g. BB-7K2QD"
                  aria-invalid={!!errors.ref}
                />
              </Field>
              <Field label="Email you booked with" id={`${id}-email`} error={errors.email}>
                <input
                  id={`${id}-email`}
                  type="email"
                  className="input"
                  value={emailValue}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((er) => ({ ...er, email: undefined }));
                  }}
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                />
              </Field>
            </div>
            <p className="-mt-2 text-xs text-muted">
              We only use these to check the booking is yours. Your review shows your first name, last initial and your pet&apos;s name.
            </p>

            {status === "error" && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
            <button disabled={status === "sending"} className={buttonClass("brand", "py-3")}>
              {status === "sending" && <Loader2 className="size-4 animate-spin" />}
              {status === "sending" ? "Sending…" : "Submit review"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
