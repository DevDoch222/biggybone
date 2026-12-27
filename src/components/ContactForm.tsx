"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useId, useState } from "react";
import { buttonClass } from "@/components/ui/Button";

type Errors = Partial<Record<"name" | "email" | "message", string>>;
const empty = { name: "", email: "", phone: "", topic: "Booking question", message: "" };

export function ContactForm() {
  const id = useId();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState<{ ticket: string; message: string } | null>(null);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.status === 422) {
        setErrors(data.errors);
        setStatus("idle");
        return;
      }
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      setStatus("sent");
      setForm(empty);
    } catch (err) {
      setServerError(err instanceof Error && err.message ? err.message : "");
      setStatus("error");
    }
  }

  return (
    <div className="relative rounded-[1.75rem] bg-white p-6 sm:p-10">
      <AnimatePresence mode="wait">
        {status === "sent" && result ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-16 text-center">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }}>
              <CheckCircle2 className="size-16 text-emerald-500" />
            </motion.span>
            <h2 className="mt-5 text-2xl font-semibold">Message received!</h2>
            <p className="mt-2 max-w-sm text-muted">{result.message}</p>
            <p className="mt-4 rounded-full bg-cream px-4 py-1.5 text-sm">Ticket <strong>{result.ticket}</strong></p>
            <button onClick={() => setStatus("idle")} className={buttonClass("outline", "mt-8")}>Send another message</button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            <h2 className="text-2xl font-semibold sm:col-span-2">Send us a message</h2>
            <Field label="Your name" id={`${id}-name`} error={errors.name}>
              <input id={`${id}-name`} className="input" value={form.name} onChange={set("name")} aria-invalid={!!errors.name} autoComplete="name" />
            </Field>
            <Field label="Email" id={`${id}-email`} error={errors.email}>
              <input id={`${id}-email`} type="email" className="input" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} autoComplete="email" />
            </Field>
            <Field label="Phone (optional)" id={`${id}-phone`}>
              <input id={`${id}-phone`} type="tel" className="input" value={form.phone} onChange={set("phone")} autoComplete="tel" />
            </Field>
            <Field label="Topic" id={`${id}-topic`}>
              <select id={`${id}-topic`} className="input" value={form.topic} onChange={set("topic")}>
                {["Booking question", "Schedule a tour", "Meet & greet", "Grooming", "Mating", "Something else"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Message" id={`${id}-message`} error={errors.message} className="sm:col-span-2">
              <textarea id={`${id}-message`} rows={5} className="input resize-none" value={form.message} onChange={set("message")} aria-invalid={!!errors.message} placeholder="Tell us about your pet and what you need…" />
            </Field>
            {status === "error" && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{serverError || "Something went wrong. Please try again or call us."}</p>}
            <button disabled={status === "sending"} className={buttonClass("brand", "py-3 sm:col-span-2")}>
              {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Field({ label, id, error, children, className = "" }: { label: string; id: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-1 text-xs text-red-600">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
