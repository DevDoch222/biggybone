"use client";

import { motion } from "framer-motion";
import { Loader2, PackageCheck, ShoppingBag, Store, Truck } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { shopConfig, site } from "@/lib/data";
import { useCart } from "@/lib/cart-store";
import { currency } from "@/lib/pricing";
import type { OrderRow } from "@/lib/types";
import { orderMessageForBusiness, type OrderSummary } from "@/lib/whatsapp";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Field } from "@/components/ContactForm";
import { CartLines } from "./CartLines";

type Errors = Partial<Record<"customerName" | "phone" | "email" | "address" | "items", string>>;

export function Checkout() {
  const id = useId();
  const { items, subtotal, clear } = useCart();
  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [form, setForm] = useState({ customerName: "", phone: "", email: "", address: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [problem, setProblem] = useState<{ msg: string; offline?: boolean } | null>(null);
  const [order, setOrder] = useState<OrderRow | null>(null);

  const fee = method === "delivery" && subtotal < shopConfig.freeDeliveryFrom ? shopConfig.deliveryFee : 0;
  const total = subtotal + fee;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const draftSummary = (ref: string): OrderSummary => ({
    ref,
    customerName: form.customerName,
    phone: form.phone,
    deliveryMethod: method,
    address: form.address,
    items: items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
    subtotal,
    deliveryFee: fee,
    total,
    notes: form.notes,
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setProblem(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, deliveryMethod: method, items: items.map((i) => ({ productId: i.productId, qty: i.qty })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422) return setErrors(data.errors ?? {});
      if (!res.ok) return setProblem({ msg: data.error ?? "Something went wrong.", offline: data.offline });
      setOrder(data.order);
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setProblem({ msg: "We couldn't reach the shop. Check your connection or order on WhatsApp.", offline: true });
    } finally {
      setStatus("idle");
    }
  }

  if (order) {
    const summary: OrderSummary = {
      ref: order.ref,
      customerName: order.customer_name,
      phone: order.phone,
      deliveryMethod: order.delivery_method,
      address: order.address,
      items: order.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      subtotal: order.subtotal,
      deliveryFee: order.delivery_fee,
      total: order.total,
      notes: order.notes,
    };
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-xl rounded-[2rem] bg-white p-8 text-center sm:p-10">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }} className="mx-auto grid size-20 place-items-center rounded-full bg-brand text-white">
          <PackageCheck className="size-9" />
        </motion.span>
        <h2 className="mt-6 text-3xl font-semibold">Order placed!</h2>
        <p className="mt-2 text-muted">
          Your items are reserved. Send the order to us on WhatsApp and we&apos;ll confirm {order.delivery_method === "delivery" ? "delivery" : "pickup"} time.
        </p>
        <WhatsAppButton text={orderMessageForBusiness(summary)} size="lg" className="mt-6 w-full">Send order on WhatsApp</WhatsAppButton>
        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl bg-cream p-4"><p className="text-xs text-muted">Order ref</p><p className="text-lg font-bold">{order.ref}</p></div>
          <div className="rounded-2xl bg-cream p-4"><p className="text-xs text-muted">Pay on {order.delivery_method === "delivery" ? "delivery" : "pickup"}</p><p className="text-lg font-bold text-brand">{currency(order.total)}</p></div>
        </div>
        <Link href="/shop" className={buttonClass("outline", "mt-6")}>Keep shopping</Link>
      </motion.div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-[2rem] bg-white px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-brand"><ShoppingBag className="size-7" /></span>
        <h2 className="mt-5 text-xl font-semibold">Your cart is empty</h2>
        <p className="mt-1 text-muted">Find something your best friend will love.</p>
        <Link href="/shop" className={buttonClass("brand", "mt-6")}>Browse the shop</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6 rounded-[1.5rem] bg-white p-5 sm:rounded-[2rem] sm:p-8">
        <div>
          <h2 className="text-xl font-semibold sm:text-2xl">How would you like it?</h2>
          <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Delivery method">
            {([
              { v: "delivery", label: "Lagos delivery", sub: subtotal >= shopConfig.freeDeliveryFrom ? "Free" : currency(shopConfig.deliveryFee), Icon: Truck },
              { v: "pickup", label: "Pick up at hub", sub: "Free", Icon: Store },
            ] as const).map(({ v, label, sub, Icon }) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={method === v}
                onClick={() => setMethod(v)}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${method === v ? "border-brand bg-brand-soft" : "border-black/5 hover:border-black/15"}`}
              >
                <Icon className={`size-5 shrink-0 ${method === v ? "text-brand" : "text-muted"}`} />
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="text-xs text-muted">{sub}</span>
                </span>
              </button>
            ))}
          </div>
          {method === "pickup" && <p className="mt-3 text-xs text-muted">{shopConfig.pickupNote}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" id={`${id}-name`} error={errors.customerName} className="sm:col-span-2">
            <input id={`${id}-name`} className="input" autoComplete="name" value={form.customerName} onChange={set("customerName")} aria-invalid={!!errors.customerName} />
          </Field>
          <Field label="Phone (WhatsApp)" id={`${id}-phone`} error={errors.phone}>
            <input id={`${id}-phone`} type="tel" className="input" autoComplete="tel" placeholder="0803 123 4567" value={form.phone} onChange={set("phone")} aria-invalid={!!errors.phone} />
          </Field>
          <Field label="Email (optional)" id={`${id}-email`} error={errors.email}>
            <input id={`${id}-email`} type="email" className="input" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} />
          </Field>
          {method === "delivery" && (
            <Field label="Delivery address" id={`${id}-addr`} error={errors.address} className="sm:col-span-2">
              <textarea id={`${id}-addr`} rows={2} className="input resize-none" autoComplete="street-address" placeholder="House number, street, area, Lagos" value={form.address} onChange={set("address")} aria-invalid={!!errors.address} />
            </Field>
          )}
          <Field label="Notes (optional)" id={`${id}-notes`} className="sm:col-span-2">
            <textarea id={`${id}-notes`} rows={2} className="input resize-none" placeholder="Sizes, colours, landmark…" value={form.notes} onChange={set("notes")} />
          </Field>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[1.5rem] bg-white p-5 sm:rounded-[2rem] sm:p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <CartLines />
          <dl className="space-y-2 border-t border-black/5 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{currency(subtotal)}</dd></div>
            <div className="flex justify-between">
              <dt className="text-muted">{method === "delivery" ? "Delivery" : "Pickup"}</dt>
              <dd>{fee ? currency(fee) : "Free"}</dd>
            </div>
            <div className="flex items-end justify-between border-t border-black/5 pt-3">
              <dt className="font-semibold">Total</dt>
              <dd className="text-2xl font-bold text-brand">{currency(total)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-muted">💵 Pay on {method === "delivery" ? "delivery" : "pickup"} by cash or transfer.</p>

          {(problem || errors.items) && (
            <div role="alert" className="mt-4 space-y-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
              <p>{problem?.msg ?? errors.items}</p>
              {problem?.offline && (
                <WhatsAppButton size="sm" text={orderMessageForBusiness(draftSummary("(new order)"))}>Order on WhatsApp instead</WhatsAppButton>
              )}
            </div>
          )}

          <button disabled={status === "sending"} className={buttonClass("brand", "mt-5 w-full py-3.5")}>
            {status === "sending" && <Loader2 className="size-4 animate-spin" />}
            {status === "sending" ? "Placing order…" : `Place order · ${currency(total)}`}
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            Questions? Call <a href={site.phoneHref} className="font-medium text-ink">{site.phone}</a>
          </p>
        </div>
      </aside>
    </form>
  );
}
