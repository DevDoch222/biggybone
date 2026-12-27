"use client";

import { Loader2, Minus, Plus } from "lucide-react";
import { useState, useTransition } from "react";
import {
  adjustStock, saveBookingNotes, saveOrderNotes, setBookingPayment, setBookingStatus, setMessageHandled, setOrderStatus, setProductActive, setReviewHidden,
  type ActionResult,
} from "@/app/admin/actions";
import { bookingStatusLabel, orderStatusLabel, paymentLabel, type BookingStatus, type OrderStatus, type PaymentStatus } from "@/lib/types";
import { InlineFlash, type Flash } from "./Toast";

function useAction() {
  const [pending, start] = useTransition();
  const [flash, setFlash] = useState<Flash>(null);
  const run = (fn: () => Promise<ActionResult>, onOk?: () => void) =>
    start(async () => {
      const r = await fn();
      setFlash(r.ok ? (r.message ? { ok: true, text: r.message } : null) : { ok: false, text: r.error });
      if (r.ok) onOk?.();
      setTimeout(() => setFlash(null), 3500);
    });
  return { pending, flash, run };
}

export function BookingStatusSelect({ id, status, compact = false }: { id: string; status: BookingStatus; compact?: boolean }) {
  const { pending, flash, run } = useAction();
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <select
          aria-label="Booking status"
          defaultValue={status}
          disabled={pending}
          onChange={(e) => run(() => setBookingStatus(id, e.target.value as BookingStatus))}
          className={`rounded-full border border-black/10 bg-white font-medium outline-none focus:border-brand ${compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-sm"}`}
        >
          {(Object.keys(bookingStatusLabel) as BookingStatus[]).map((s) => <option key={s} value={s}>{bookingStatusLabel[s]}</option>)}
        </select>
        {pending && <Loader2 className="size-4 animate-spin text-muted" />}
      </div>
      {!compact && <InlineFlash flash={flash} />}
      {compact && flash && !flash.ok && <InlineFlash flash={flash} />}
    </div>
  );
}

export function PaymentSelect({ id, payment, compact = false }: { id: string; payment: PaymentStatus; compact?: boolean }) {
  const { pending, flash, run } = useAction();
  const [value, setValue] = useState(payment);
  const tone = value === "paid" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : value === "deposit" ? "border-sky-200 bg-sky-50 text-sky-800" : "border-amber-200 bg-amber-50 text-amber-800";
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <select
          aria-label="Payment"
          value={value}
          disabled={pending}
          onChange={(e) => {
            const next = e.target.value as PaymentStatus;
            const prev = value;
            setValue(next);
            run(async () => {
              const r = await setBookingPayment(id, next);
              if (!r.ok) setValue(prev);
              return r;
            });
          }}
          className={`rounded-full border font-medium outline-none focus:border-brand ${tone} ${compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-sm"}`}
        >
          {(Object.keys(paymentLabel) as PaymentStatus[]).map((s) => <option key={s} value={s}>{paymentLabel[s]}</option>)}
        </select>
        {pending && <Loader2 className="size-4 animate-spin text-muted" />}
      </div>
      {!compact && <InlineFlash flash={flash} />}
      {compact && flash && !flash.ok && <InlineFlash flash={flash} />}
    </div>
  );
}

export function OrderStatusSelect({ id, status, compact = false }: { id: string; status: OrderStatus; compact?: boolean }) {
  const { pending, flash, run } = useAction();
  const [value, setValue] = useState(status);
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <select
          aria-label="Order status"
          value={value}
          disabled={pending || status === "cancelled"}
          onChange={(e) => {
            const next = e.target.value as OrderStatus;
            if (next === "cancelled" && !confirm("Cancel this order? Its items will be returned to stock.")) return;
            const prev = value;
            setValue(next);
            run(async () => {
              const r = await setOrderStatus(id, next);
              if (!r.ok) setValue(prev);
              return r;
            });
          }}
          className={`rounded-full border border-black/10 bg-white font-medium outline-none focus:border-brand disabled:opacity-60 ${compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-sm"}`}
        >
          {(Object.keys(orderStatusLabel) as OrderStatus[]).map((s) => <option key={s} value={s}>{orderStatusLabel[s]}</option>)}
        </select>
        {pending && <Loader2 className="size-4 animate-spin text-muted" />}
      </div>
      {(!compact || (flash && !flash.ok)) && <InlineFlash flash={flash} />}
    </div>
  );
}

export function NotesForm({ id, kind, initial }: { id: string; kind: "booking" | "order"; initial: string | null }) {
  const { pending, flash, run } = useAction();
  const [notes, setNotes] = useState(initial ?? "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => (kind === "booking" ? saveBookingNotes(id, notes) : saveOrderNotes(id, notes)));
      }}
      className="space-y-2"
    >
      <label htmlFor={`notes-${id}`} className="text-sm font-medium">Staff notes <span className="text-muted">(only visible to staff)</span></label>
      <textarea id={`notes-${id}`} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="input resize-y" placeholder="Feeding changes, who dropped off, anything the next shift should know…" />
      <div className="flex items-center justify-between gap-3">
        <InlineFlash flash={flash} />
        <button disabled={pending} className="ml-auto inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-black disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />} Save notes
        </button>
      </div>
    </form>
  );
}

export function StockAdjuster({ id, stock, lowAt }: { id: string; stock: number; lowAt: number }) {
  const { pending, flash, run } = useAction();
  const [value, setValue] = useState(stock);
  const [custom, setCustom] = useState("");
  const change = (delta: number) => {
    const prev = value;
    setValue((v) => Math.max(0, v + delta));
    run(async () => {
      const r = await adjustStock(id, delta);
      if (!r.ok) setValue(prev);
      return { ...r, message: undefined } as ActionResult;
    });
  };
  const tone = value === 0 ? "text-red-600" : value <= lowAt ? "text-amber-600" : "text-ink";
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1">
        <button type="button" disabled={pending || value === 0} onClick={() => change(-1)} className="grid size-8 place-items-center rounded-full ring-1 ring-black/10 hover:bg-cream disabled:opacity-40" aria-label="Remove one from stock">
          <Minus className="size-3.5" />
        </button>
        <span className={`w-10 text-center text-base font-bold tabular-nums ${tone}`}>{value}</span>
        <button type="button" disabled={pending} onClick={() => change(1)} className="grid size-8 place-items-center rounded-full ring-1 ring-black/10 hover:bg-cream disabled:opacity-40" aria-label="Add one to stock">
          <Plus className="size-3.5" />
        </button>
        <form
          className="ml-1 flex"
          onSubmit={(e) => {
            e.preventDefault();
            const n = parseInt(custom, 10);
            if (Number.isInteger(n) && n !== 0) change(n);
            setCustom("");
          }}
        >
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value.replace(/[^\d-]/g, ""))}
            placeholder="+/-"
            aria-label="Add or remove a number of items"
            className="w-14 rounded-full border border-black/10 px-2 py-1 text-center text-xs outline-none focus:border-brand"
          />
        </form>
      </div>
      <InlineFlash flash={flash} />
    </div>
  );
}

export function ActiveToggle({ id, active }: { id: string; active: boolean }) {
  const { pending, run } = useAction();
  const [on, setOn] = useState(active);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={on ? "Visible in shop" : "Hidden from shop"}
      title={on ? "Visible in shop" : "Hidden from shop"}
      disabled={pending}
      onClick={() => {
        const next = !on;
        setOn(next);
        run(async () => {
          const r = await setProductActive(id, next);
          if (!r.ok) setOn(!next);
          return { ...r, message: undefined } as ActionResult;
        });
      }}
      className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-emerald-500" : "bg-black/15"}`}
    >
      <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export function HandledToggle({ id, handled }: { id: string; handled: boolean }) {
  const { pending, run } = useAction();
  return (
    <button
      disabled={pending}
      onClick={() => run(() => setMessageHandled(id, !handled))}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
        handled ? "bg-black/5 text-ink hover:bg-black/10" : "bg-emerald-600 text-white hover:bg-emerald-700"
      }`}
    >
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      {handled ? "Reopen" : "Mark as handled"}
    </button>
  );
}

export function ReviewVisibility({ id, hidden }: { id: string; hidden: boolean }) {
  const { pending, flash, run } = useAction();
  return (
    <span className="inline-flex items-center gap-2">
      <button
        disabled={pending}
        onClick={() => run(() => setReviewHidden(id, !hidden))}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
          hidden ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-black/5 text-ink hover:bg-black/10"
        }`}
      >
        {pending && <Loader2 className="size-3.5 animate-spin" />}
        {hidden ? "Show on website" : "Hide"}
      </button>
      <InlineFlash flash={flash} />
    </span>
  );
}
