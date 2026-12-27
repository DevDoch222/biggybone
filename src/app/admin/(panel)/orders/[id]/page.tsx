import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, MapPin, Phone, Store, Truck } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { currency } from "@/lib/pricing";
import { getServiceClient } from "@/lib/supabase/service";
import type { OrderRow, OrderStatus } from "@/lib/types";
import { orderMessageForCustomer, summaryOfOrder } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { NotesForm, OrderStatusSelect } from "@/components/admin/Controls";
import { Card, OrderBadge, Skeleton } from "@/components/admin/ui";
import { dateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Order" };

async function OrderDetail({ id }: { id: string }) {
  await requireStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await getServiceClient().from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as OrderRow;
  const summary = summaryOfOrder(o);

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All orders
      </Link>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Order {o.ref}</h1>
            <OrderBadge status={o.status} />
          </div>
          <p className="mt-1 text-sm text-muted">Placed {dateTime(o.created_at)} · pay on {o.delivery_method}</p>
        </div>
        <OrderStatusSelect id={o.id} status={o.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card>
            <ul className="divide-y divide-black/5">
              {o.items.map((i) => (
                <li key={i.product_id} className="flex items-center gap-4 px-5 py-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {i.image_url && <Image src={i.image_url} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{i.name}</span>
                    <span className="text-xs text-muted">{i.qty} × {currency(i.price)}</span>
                  </span>
                  <span className="font-semibold">{currency(i.qty * i.price)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-black/5 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{currency(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{o.delivery_method === "delivery" ? "Delivery" : "Pickup"}</dt><dd>{o.delivery_fee ? currency(o.delivery_fee) : "Free"}</dd></div>
              <div className="flex justify-between pt-1 text-base font-semibold"><dt>Total to collect</dt><dd className="text-brand">{currency(o.total)}</dd></div>
            </dl>
          </Card>
          {o.notes && (
            <Card className="p-5">
              <p className="text-sm font-medium">Customer notes</p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">{o.notes}</p>
            </Card>
          )}
          <Card className="p-5">
            <NotesForm id={o.id} kind="order" initial={o.staff_notes} />
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Customer</p>
            <p className="mt-1 text-lg font-semibold">{o.customer_name}</p>
            <div className="mt-4 space-y-2 text-sm">
              <a href={`tel:${o.phone}`} className="flex items-center gap-2 hover:text-brand"><Phone className="size-4" /> {o.phone}</a>
              {o.email && <a href={`mailto:${o.email}`} className="block break-all hover:text-brand">{o.email}</a>}
              <p className="flex items-start gap-2">
                {o.delivery_method === "delivery" ? <Truck className="mt-0.5 size-4 shrink-0" /> : <Store className="mt-0.5 size-4 shrink-0" />}
                {o.delivery_method === "delivery" ? "Delivery" : "Pickup at the hub"}
              </p>
              {o.address && (
                <a href={`https://maps.google.com/?q=${encodeURIComponent(o.address)}`} target="_blank" rel="noreferrer" className="flex items-start gap-2 hover:text-brand">
                  <MapPin className="mt-0.5 size-4 shrink-0" /> {o.address}
                </a>
              )}
            </div>
          </Card>
          <Card className="p-5">
            <p className="font-semibold">Message on WhatsApp</p>
            <p className="mt-1 text-xs text-muted">Opens WhatsApp with a ready-made message for the customer.</p>
            <div className="mt-4 flex flex-col gap-2">
              {(["confirmed", "out_for_delivery", "delivered", "cancelled"] as OrderStatus[]).map((s) => (
                <WhatsAppButton key={s} size="sm" phone={o.phone} text={orderMessageForCustomer(summary, s)}>
                  {s === "confirmed" ? "Confirm order" : s === "out_for_delivery" ? "On its way" : s === "delivered" ? "Delivered, thank you" : "Cancellation notice"}
                </WhatsAppButton>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return <Suspense fallback={<Skeleton rows={4} />}>{params.then(({ id }) => <OrderDetail id={id} />)}</Suspense>;
}
