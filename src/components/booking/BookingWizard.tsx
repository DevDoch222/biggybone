"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, Loader2, Minus, PartyPopper, Plus, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { currency, quote } from "@/lib/pricing";
import {
  describeLines,
  extras,
  foodLabel,
  foodShort,
  getRate,
  LONG_STAY_NIGHTS,
  MAX_PETS,
  rates,
  speciesInfo,
  speciesList,
  type Food,
  type PetLine,
} from "@/lib/rates";
import { useBookings } from "@/lib/bookings-store";
import { isEmail, isFilled, isPhone } from "@/lib/validate";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { bookingMessageForBusiness, type BookingSummary } from "@/lib/whatsapp";
import { Field } from "@/components/ContactForm";

type Form = {
  checkIn: string;
  checkOut: string;
  food: Food;
  lines: (PetLine & { key: number })[];
  petName: string;
  breed: string;
  age: string;
  vaccinated: boolean;
  notes: string;
  ownerName: string;
  email: string;
  phone: string;
  extras: string[];
  agree: boolean;
};

type Errors = Partial<Record<keyof Form, string>>;
type Done = { ref: string; total: number; deposit: number; discount: number };

const STEPS = ["Stay", "Your pets", "Your details", "Review"];
const stepOfField: Partial<Record<keyof Form, number>> = {
  lines: 0, checkIn: 0, checkOut: 0, petName: 1, vaccinated: 1, ownerName: 2, email: 2, phone: 2,
};

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const noop = () => () => {};
/** Today's date, browser-only (empty during prerender so server/client HTML match). */
function useToday() {
  return useSyncExternalStore(noop, () => iso(new Date()), () => "");
}
const addDays = (s: string, n: number) => {
  const d = new Date(s + "T00:00:00");
  d.setDate(d.getDate() + n);
  return iso(d);
};
const fmt = (s: string) =>
  s ? new Date(s + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "-";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function BookingWizard() {
  const params = useSearchParams();
  const today = useToday();
  const uid = useId();
  const { add } = useBookings();

  const [form, setForm] = useState<Form>(() => ({
    checkIn: "",
    checkOut: "",
    food: "ours",
    lines: [{ key: 0, rateId: getRate(params.get("pet") ?? "")?.id ?? "dog-medium", count: 1 }],
    petName: "",
    breed: "",
    age: "",
    vaccinated: false,
    notes: "",
    ownerName: "",
    email: "",
    phone: "",
    extras: [],
    agree: false,
  }));
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [offline, setOffline] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  const q = useMemo(() => quote(form), [form]);
  const totalPets = form.lines.reduce((n, l) => n + l.count, 0);
  const hasDogOrCat = form.lines.some((l) => ["dog", "cat"].includes(getRate(l.rateId)?.species ?? ""));
  const firstSpecies = getRate(form.lines[0]?.rateId ?? "")?.species ?? "dog";
  const petsLabel = `${describeLines(form.lines)} (${foodShort[form.food]})`;

  const update = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const setLine = (i: number, patch: Partial<PetLine>) =>
    update("lines", form.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const addLine = () => {
    const used = new Set(form.lines.map((l) => l.rateId));
    const next = rates.find((r) => !used.has(r.id)) ?? rates[0];
    update("lines", [...form.lines, { key: Math.max(...form.lines.map((l) => l.key), 0) + 1, rateId: next.id, count: 1 }]);
  };

  function validate(s: number): Errors {
    const e: Errors = {};
    if (s === 0) {
      if (totalPets < 1) e.lines = "Add at least one pet.";
      if (!form.checkIn) e.checkIn = "Choose a check-in date.";
      else if (today && form.checkIn < today) e.checkIn = "Date can't be in the past.";
      if (!form.checkOut) e.checkOut = "Choose a check-out date.";
      else if (form.checkIn && form.checkOut <= form.checkIn) e.checkOut = "Check-out must be after check-in.";
    }
    if (s === 1) {
      if (!isFilled(form.petName)) e.petName = totalPets > 1 ? "What are your pets' names?" : "What's your pet's name?";
      if (!form.vaccinated) e.vaccinated = "Please confirm your pet meets our admission requirements.";
    }
    if (s === 2) {
      if (!isFilled(form.ownerName, 2)) e.ownerName = "Please enter your name.";
      if (!isEmail(form.email)) e.email = "Please enter a valid email.";
      if (!isPhone(form.phone)) e.phone = "Please enter a valid phone number.";
    }
    if (s === 3 && !form.agree) e.agree = "Please accept the booking terms.";
    return e;
  }

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length === 0) goTo(step + 1);
  };

  async function submit() {
    const e = validate(3);
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setServerError("");
    setOffline(false);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.status === 422) {
        const errs = data.errors as Errors;
        setErrors(errs);
        const first = Math.min(...Object.keys(errs).map((k) => stepOfField[k as keyof Form] ?? 3));
        goTo(first);
        return;
      }
      if (res.status === 503 && data.offline) {
        setOffline(true);
        setServerError(data.error);
        return;
      }
      if (!res.ok) {
        setServerError(data.error ?? "We couldn't complete your booking. Please try again or WhatsApp us.");
        return;
      }
      add({
        ref: data.ref,
        createdAt: data.createdAt,
        label: petsLabel,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        pets: totalPets,
        petName: form.petName,
        species: data.species,
        ownerName: form.ownerName,
        email: form.email,
        phone: form.phone,
        breed: form.breed,
        notes: form.notes,
        total: data.total,
        deposit: data.deposit,
        discount: data.discount,
        extras: form.extras,
        status: "pending",
      });
      setDone({ ref: data.ref, total: data.total, deposit: data.deposit, discount: data.discount });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError("We couldn't complete your booking. Please try again or call us.");
    } finally {
      setSubmitting(false);
    }
  }

  const summary = (ref: string, d: Omit<Done, "ref"> = q): BookingSummary => ({
    ref,
    checkIn: form.checkIn,
    checkOut: form.checkOut,
    pets: petsLabel,
    petName: form.petName,
    breed: form.breed,
    ownerName: form.ownerName,
    phone: form.phone,
    total: d.total,
    deposit: d.deposit,
    discount: d.discount,
    extras: form.extras,
    notes: form.notes,
  });

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-xl rounded-[2rem] bg-white p-6 text-center sm:p-10">
        <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.15 }} className="mx-auto grid size-20 place-items-center rounded-full bg-brand text-white">
          <PartyPopper className="size-9" />
        </motion.span>
        <h2 className="mt-6 text-3xl font-semibold">Booking received!</h2>
        <p className="mt-2 text-muted">
          We can&apos;t wait to meet {form.petName}. Send your booking to us on WhatsApp and we&apos;ll confirm it and share payment details for the deposit.
        </p>
        <WhatsAppButton text={bookingMessageForBusiness(summary(done.ref, done))} size="lg" className="mt-6 w-full">
          Send booking on WhatsApp
        </WhatsAppButton>
        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl bg-cream p-4"><p className="text-xs text-muted">Booking ref</p><p className="text-lg font-bold">{done.ref}</p></div>
          <div className="rounded-2xl bg-cream p-4"><p className="text-xs text-muted">Total</p><p className="text-lg font-bold">{currency(done.total)}</p></div>
          <div className="col-span-2 rounded-2xl bg-brand-soft p-4">
            <p className="text-xs text-brand">Deposit to secure your booking (70%)</p>
            <p className="text-2xl font-bold text-brand">{currency(done.deposit)}</p>
            <p className="mt-1 text-xs text-muted">Balance of {currency(done.total - done.deposit)} due before or at check-in.</p>
          </div>
          <div className="rounded-2xl bg-cream p-4"><p className="text-xs text-muted">Check-in</p><p className="font-semibold">{fmt(form.checkIn)}</p></div>
          <div className="rounded-2xl bg-cream p-4"><p className="text-xs text-muted">Check-out</p><p className="font-semibold">{fmt(form.checkOut)}</p></div>
        </div>
        {done.discount > 0 && <p className="mt-4 text-sm text-emerald-700">Includes a {currency(done.discount)} new-client long-stay discount.</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/bookings" className={buttonClass("brand")}>View my bookings</Link>
          <Link href="/" className={buttonClass("outline")}>Back home</Link>
        </div>
      </motion.div>
    );
  }

  const ids = (k: string) => `${uid}-${k}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-[1.5rem] bg-white p-4 sm:rounded-[2rem] sm:p-8">
        {/* Progress */}
        <ol className="mb-8 grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => i < step && goTo(i)}
                className="w-full text-left disabled:cursor-default"
                aria-current={i === step ? "step" : undefined}
              >
                <div className="h-1.5 overflow-hidden rounded-full bg-black/5">
                  <motion.div className="h-full rounded-full bg-brand" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5 }} />
                </div>
                <span className={`mt-2 hidden text-xs font-medium sm:block ${i <= step ? "text-ink" : "text-muted"}`}>
                  {i + 1}. {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="-mt-5 mb-6 text-xs font-medium text-muted sm:hidden">
          Step {step + 1} of {STEPS.length} · <span className="text-ink">{STEPS[step]}</span>
        </p>

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <div className="space-y-7">
                <h2 className="text-xl font-semibold sm:text-2xl">Plan the stay</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Check-in" id={ids("in")} error={errors.checkIn}>
                    <input
                      id={ids("in")}
                      type="date"
                      min={today || undefined}
                      className="input"
                      value={form.checkIn}
                      aria-invalid={!!errors.checkIn}
                      onChange={(e) => {
                        const v = e.target.value;
                        update("checkIn", v);
                        if (v && (!form.checkOut || form.checkOut <= v)) update("checkOut", addDays(v, 1));
                      }}
                    />
                  </Field>
                  <Field label="Check-out" id={ids("out")} error={errors.checkOut}>
                    <input
                      id={ids("out")}
                      type="date"
                      min={form.checkIn ? addDays(form.checkIn, 1) : today || undefined}
                      className="input"
                      value={form.checkOut}
                      aria-invalid={!!errors.checkOut}
                      onChange={(e) => update("checkOut", e.target.value)}
                    />
                  </Field>
                </div>

                <div>
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium">Your pets</p>
                    <Link href="/pricing#size-guide" target="_blank" className="text-xs font-medium text-brand hover:underline">Dog size guide</Link>
                  </div>
                  <ul className="space-y-2">
                    <AnimatePresence initial={false}>
                      {form.lines.map((l, i) => {
                        const rate = getRate(l.rateId)!;
                        const room = MAX_PETS - totalPets;
                        return (
                          <motion.li
                            key={l.key}
                            layout
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/5 p-3"
                          >
                            <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-sand">
                              <Image src={speciesInfo[rate.species].image} alt="" fill sizes="44px" className="object-cover" />
                            </span>
                            <select
                              aria-label={`Pet type ${i + 1}`}
                              className="input min-w-0 flex-1 basis-40"
                              value={l.rateId}
                              onChange={(e) => setLine(i, { rateId: e.target.value })}
                            >
                              {speciesList.map((sp) => (
                                <optgroup key={sp} label={speciesInfo[sp].plural}>
                                  {rates.filter((r) => r.species === sp).map((r) => (
                                    <option key={r.id} value={r.id}>{r.name}{r.detail ? ` (${r.detail})` : ""}</option>
                                  ))}
                                </optgroup>
                              ))}
                            </select>
                            <div className="flex items-center gap-2">
                              <button type="button" aria-label="One fewer" onClick={() => setLine(i, { count: Math.max(1, l.count - 1) })} disabled={l.count <= 1} className="grid size-8 place-items-center rounded-full border border-black/10 hover:bg-cream disabled:opacity-40">
                                <Minus className="size-3.5" />
                              </button>
                              <motion.span key={l.count} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="w-5 text-center font-bold" aria-live="polite">{l.count}</motion.span>
                              <button type="button" aria-label="One more" onClick={() => setLine(i, { count: l.count + 1 })} disabled={room <= 0} className="grid size-8 place-items-center rounded-full border border-black/10 hover:bg-cream disabled:opacity-40">
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                            <span className="ml-auto text-right text-sm font-semibold">
                              {currency(rate[form.food])}
                              <span className="block text-[10px] font-medium text-muted">per pet / day</span>
                            </span>
                            {form.lines.length > 1 && (
                              <button type="button" aria-label={`Remove ${rate.name}`} onClick={() => update("lines", form.lines.filter((_, j) => j !== i))} className="grid size-8 place-items-center rounded-full text-muted hover:bg-cream hover:text-ink">
                                <X className="size-4" />
                              </button>
                            )}
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>
                  {totalPets < MAX_PETS && (
                    <button type="button" onClick={addLine} className="mt-3 inline-flex items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-brand hover:underline">
                      <Plus className="size-4" /> Add another pet
                    </button>
                  )}
                  {errors.lines && <p className="mt-1 text-xs text-red-600">{errors.lines}</p>}
                </div>

                <div>
                  <p className="mb-3 text-sm font-medium">Food & supplies</p>
                  <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Food and supplies">
                    {([
                      { v: "ours", sub: "Quality food & supplies included" },
                      { v: "own", sub: "Bring their own and pay less" },
                    ] as const).map(({ v, sub }) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={form.food === v}
                        onClick={() => update("food", v)}
                        className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${form.food === v ? "border-brand bg-brand-soft" : "border-black/5 hover:border-black/15"}`}
                      >
                        <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition ${form.food === v ? "border-brand bg-brand text-white" : "border-black/15"}`}>
                          {form.food === v && <Check className="size-3" />}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold">{foodLabel[v]}</span>
                          <span className="text-xs text-muted">{sub}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold sm:text-2xl">Tell us about {form.petName || (totalPets > 1 ? "your pets" : "your pet")}</h2>
                <p className="-mt-2 text-sm text-muted">{describeLines(form.lines)}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={totalPets > 1 ? "Pet names" : "Pet name"} id={ids("pet")} error={errors.petName}>
                    <input id={ids("pet")} className="input" value={form.petName} onChange={(e) => update("petName", e.target.value)} aria-invalid={!!errors.petName} placeholder={totalPets > 1 ? "e.g. Mochi & Luna" : "e.g. Mochi"} />
                  </Field>
                  <Field label={totalPets > 1 ? "Breeds" : "Breed"} id={ids("breed")}>
                    <input id={ids("breed")} className="input" value={form.breed} onChange={(e) => update("breed", e.target.value)} placeholder="e.g. French Bulldog" />
                  </Field>
                  <Field label="Age" id={ids("age")} className="sm:col-span-2">
                    <input id={ids("age")} className="input" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="e.g. 3 years" />
                  </Field>
                </div>
                <Field label="Feeding, medication, health & behaviour notes" id={ids("notes")}>
                  <textarea id={ids("notes")} rows={4} className="input resize-none" value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Feeding schedule, medication, medical conditions, fears, favourite toys…" />
                </Field>
                <Checkbox checked={form.vaccinated} onChange={(v) => update("vaccinated", v)} error={errors.vaccinated}>
                  {totalPets > 1 ? "My pets are" : "My pet is"} healthy
                  {hasDogOrCat ? ", with up-to-date vaccination records and current tick & flea prevention" : " with no signs of infectious illness"}
                  . I&apos;ve shared any medical conditions, medication or behavioural concerns.{" "}
                  <Link href="/pricing#requirements" target="_blank" className="font-medium text-brand underline">Admission requirements</Link>
                </Checkbox>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold sm:text-2xl">Your details & extras</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" id={ids("name")} error={errors.ownerName} className="sm:col-span-2">
                    <input id={ids("name")} className="input" autoComplete="name" value={form.ownerName} onChange={(e) => update("ownerName", e.target.value)} aria-invalid={!!errors.ownerName} />
                  </Field>
                  <Field label="Email" id={ids("email")} error={errors.email}>
                    <input id={ids("email")} type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} aria-invalid={!!errors.email} />
                  </Field>
                  <Field label="Phone (WhatsApp)" id={ids("phone")} error={errors.phone}>
                    <input id={ids("phone")} type="tel" className="input" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} aria-invalid={!!errors.phone} />
                  </Field>
                </div>
                <div>
                  <p className="text-sm font-medium">Extras</p>
                  <p className="mb-3 text-xs text-muted">Priced separately. We&apos;ll confirm the cost on WhatsApp.</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {extras.map((a) => {
                      const on = form.extras.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => update("extras", on ? form.extras.filter((x) => x !== a.id) : [...form.extras, a.id])}
                          className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-sm transition ${on ? "border-brand bg-brand-soft" : "border-black/5 hover:border-black/15"}`}
                        >
                          <span className={`grid size-5 shrink-0 place-items-center rounded-md border-2 transition ${on ? "border-brand bg-brand text-white" : "border-black/15"}`}>
                            {on && <Check className="size-3" />}
                          </span>
                          <span>
                            <span className="block font-medium">{a.name}</span>
                            <span className="text-xs text-muted">{a.note}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold sm:text-2xl">Review & confirm</h2>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Dates", `${fmt(form.checkIn)} → ${fmt(form.checkOut)} · ${plural(q.nights, "night")}`],
                    ["Pets", describeLines(form.lines)],
                    ["Food & supplies", foodLabel[form.food]],
                    [totalPets > 1 ? "Names" : "Name", `${form.petName}${form.breed ? ` (${form.breed})` : ""}`],
                    ["Owner", form.ownerName],
                    ["Contact", `${form.email} · ${form.phone}`],
                    ...(form.extras.length ? [["Extras (priced separately)", extras.filter((x) => form.extras.includes(x.id)).map((x) => x.name).join(", ")]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-2xl bg-cream p-4">
                      <dt className="text-xs text-muted">{k}</dt>
                      <dd className="mt-0.5 break-words font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                {form.notes && (
                  <div className="rounded-2xl bg-cream p-4 text-sm">
                    <p className="text-xs text-muted">Notes</p>
                    <p className="mt-0.5">{form.notes}</p>
                  </div>
                )}
                <Checkbox checked={form.agree} onChange={(v) => update("agree", v)} error={errors.agree}>
                  I agree to the{" "}
                  <Link href="/pricing#terms" target="_blank" className="font-medium text-brand underline">booking terms</Link>: a 70% deposit
                  secures the booking and the balance is due before or at check-in. Late collection attracts an additional daily charge.
                </Checkbox>
                {serverError && (
                  <div role="alert" className="space-y-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                    <p>{serverError}</p>
                    {offline && (
                      <WhatsAppButton text={bookingMessageForBusiness(summary("(new request)"))} size="sm">
                        Send this request on WhatsApp
                      </WhatsAppButton>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {q.nights > 0 && (
          <div className="mt-8 flex items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm lg:hidden">
            <span className="text-muted">
              {plural(q.nights, "night")} · {plural(q.pets, "pet")}
            </span>
            <motion.span key={q.total} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-lg font-bold text-brand">
              {currency(q.total)}
            </motion.span>
          </div>
        )}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/5 pt-6 lg:mt-8">
          <button type="button" onClick={() => goTo(step - 1)} className={buttonClass("outline", step === 0 ? "invisible" : "")}>
            <ArrowLeft className="size-4" /> Back
          </button>
          {step < 3 ? (
            <button type="button" onClick={next} className={buttonClass("dark", "px-6")}>
              Continue <ArrowRight className="size-4" />
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={submitting} className={buttonClass("brand", "px-6")}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <CalendarCheck className="size-4" />}
              {submitting ? "Booking…" : `Confirm · ${currency(q.total)}`}
            </button>
          )}
        </div>
      </div>

      {/* Live summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-[2rem] bg-ink text-white">
          <div className="relative h-36">
            <AnimatePresence mode="popLayout">
              <motion.div key={firstSpecies} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Image src={speciesInfo[firstSpecies].image} alt="" fill sizes="360px" className="object-cover opacity-80" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-ink to-transparent" />
            <p className="absolute bottom-3 left-5 text-lg font-semibold">
              Boarding · {plural(q.pets, "pet")}
              <span className="block text-xs font-normal text-white/60">{foodLabel[form.food]}</span>
            </p>
          </div>
          <div className="space-y-3 p-6 text-sm">
            {q.lines.map((l) => (
              <Row
                key={l.rateId}
                label={`${l.rate.name}${l.count > 1 ? ` × ${l.count}` : ""} · ${currency(l.unit)}${q.nights ? ` × ${plural(q.nights, "night")}` : "/day"}`}
                value={q.nights ? currency(l.amount) : ""}
              />
            ))}
            {q.discount > 0 && <Row label="New-client discount (5%)" value={`−${currency(q.discount)}`} accent />}
            <div className="flex items-end justify-between border-t border-white/10 pt-4">
              <span className="text-white/60">Total</span>
              <motion.span key={q.total} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-3xl font-bold">
                {currency(q.total)}
              </motion.span>
            </div>
            {q.nights === 0 && <p className="text-xs text-white/50">Pick your dates to see the total.</p>}
            {q.nights > 0 && (
              <div className="space-y-1.5 rounded-2xl bg-white/5 p-3.5">
                <Row label="Deposit to confirm (70%)" value={currency(q.deposit)} strong />
                <Row label="Balance at check-in" value={currency(q.balance)} />
              </div>
            )}
            {q.discount > 0 && <p className="text-xs text-white/50">The 5% discount is for new clients. We&apos;ll confirm it when you book.</p>}
            {q.nights > 0 && q.nights <= LONG_STAY_NIGHTS && (
              <p className="text-xs text-white/50">New clients get 5% off stays longer than {LONG_STAY_NIGHTS} nights.</p>
            )}
            {form.extras.length > 0 && <p className="text-xs text-white/50">Extras are priced separately.</p>}
            <ul className="space-y-1.5 pt-2 text-xs text-white/60">
              {["24/7 supervision", "Regular photo & video updates", "Separate space for each species", "Holiday rates may vary by 10–15%"].map((t) => (
                <li key={t} className="flex gap-2"><Check className="size-3.5 text-blush" />{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value, accent, strong }: { label: string; value: string; accent?: boolean; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-white/60">{label}</span>
      <span className={accent ? "text-emerald-300" : strong ? "font-bold text-blush" : ""}>{value}</span>
    </div>
  );
}

function Checkbox({ checked, onChange, error, children }: { checked: boolean; onChange: (v: boolean) => void; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-sm transition ${checked ? "border-brand/40 bg-brand-soft" : error ? "border-red-300" : "border-black/5"}`}>
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-brand)]" />
        <span>{children}</span>
      </label>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
