import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShoppingCart, Store, Truck } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { currency } from "@/lib/pricing";
import { getServiceClient } from "@/lib/supabase/service";
import type { OrderRow } from "@/lib/types";
import { orderMessageForCustomer, summaryOfOrder } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { OrderStatusSelect } from "@/components/admin/Controls";
import { Card, Empty, FilterTabs, PageHeader, Pager, SearchBox, Skeleton } from "@/components/admin/ui";
import { dateTime, ilikeSafe } from "@/components/admin/format";

export const metadata: Metadata = { title: "Shop orders" };

const PER_PAGE = 25;
const TABS = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "confirmed", label: "Confirmed" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

async function OrdersTable({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  await requireStaff();
  const status = typeof sp.status === "string" && TABS.some((t) => t.key === sp.status) ? sp.status : "all";
  const q = typeof sp.q === "string" ? ilikeSafe(sp.q) : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const db = getServiceClient();
  let query = db.from("orders").select("*", { count: "exact" });
  if (status !== "all") query = query.eq("status", status);
  if (q) query = query.or(`ref.ilike.%${q}%,customer_name.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (error) throw error;
  const { count: newCount } = await db.from("orders").select("id", { count: "exact", head: true }).eq("status", "new");

  const href = (over: Record<string, string | number>) =>
    `/admin/orders?${new URLSearchParams({ status, ...(q ? { q } : {}), page: "1", ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, String(v)])) })}`;
  const rows = (data ?? []) as OrderRow[];

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs active={status} tabs={TABS.map((t) => ({ ...t, href: href({ status: t.key }), count: t.key === "new" ? newCount ?? 0 : undefined }))} />
        <SearchBox defaultValue={q} placeholder="Ref, name, phone…" hidden={{ status }} />
      </div>
      <Card>
        {rows.length === 0 ? (
          <Empty Icon={ShoppingCart} title="No orders found" text="Orders placed in the website shop appear here." />
        ) : (
          <ul className="divide-y divide-black/5">
            {rows.map((o) => (
              <li key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5">
                <Link href={`/admin/orders/${o.id}`} className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold hover:text-brand">{o.customer_name}</span>
                    <span className="text-xs text-muted">{o.ref}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                    {o.delivery_method === "delivery" ? <Truck className="size-3.5" /> : <Store className="size-3.5" />}
                    {o.items.reduce((n, i) => n + i.qty, 0)} items · {dateTime(o.created_at)}
                  </span>
                </Link>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-semibold">{currency(o.total)}</span>
                  <OrderStatusSelect id={o.id} status={o.status} compact />
                  <WhatsAppButton size="sm" phone={o.phone} text={orderMessageForCustomer(summaryOfOrder(o), o.status)}>Message</WhatsAppButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pager page={page} pages={Math.ceil((count ?? 0) / PER_PAGE)} makeHref={(p) => href({ page: p })} />
      </Card>
    </>
  );
}

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="Shop orders" sub="Stock is reserved when an order is placed. Cancelling an order returns its items to inventory." />
      <Suspense fallback={<Skeleton />}>{searchParams.then((sp) => <OrdersTable sp={sp} />)}</Suspense>
    </>
  );
}
