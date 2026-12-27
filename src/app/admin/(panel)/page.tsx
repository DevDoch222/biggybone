import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle, ArrowRight, BedDouble, CalendarClock, CalendarDays, Inbox, LogIn, LogOut, Package, ShoppingCart, Wallet,
} from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { occupancyOn } from "@/lib/availability";
import { site } from "@/lib/data";
import { describeLines, speciesInfo, speciesList } from "@/lib/rates";
import { currency } from "@/lib/pricing";
import { getServiceClient } from "@/lib/supabase/service";
import type { BookingRow, OrderRow, Product } from "@/lib/types";
import { BookingBadge, Card, CardHeader, Empty, OrderBadge, Skeleton, StatCard } from "@/components/admin/ui";
import { addDaysISO, dateTime, greeting, lagosToday, shortDate } from "@/components/admin/format";

export const metadata: Metadata = { title: "Dashboard" };

async function Dashboard({ denied }: { denied: boolean }) {
  const staff = await requireStaff();
  const db = getServiceClient();
  const today = lagosToday();
  const weekAhead = addDaysISO(today, 7);
  const monthStart = today.slice(0, 8) + "01";
  const [yy, mm] = today.split("-").map(Number);
  const nextMonthStart = mm === 12 ? `${yy + 1}-01-01` : `${yy}-${String(mm + 1).padStart(2, "0")}-01`;

  const [arrivals, departures, upcoming, pending, orders, newOrders, products, unread, occupancy, monthBookings, monthOrders] = await Promise.all([
    db.from("bookings").select("*").eq("check_in", today).in("status", ["pending", "confirmed"]).order("created_at"),
    db.from("bookings").select("*").eq("check_out", today).in("status", ["checked_in", "confirmed"]),
    db.from("bookings").select("*").gt("check_in", today).lte("check_in", weekAhead).in("status", ["pending", "confirmed"]).order("check_in").limit(8),
    db.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("orders").select("*").order("created_at", { ascending: false }).limit(5),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.from("products").select("*").eq("active", true),
    db.from("messages").select("id", { count: "exact", head: true }).eq("handled", false),
    occupancyOn(db, today),
    staff.role === "owner"
      ? db.from("bookings").select("total").neq("status", "cancelled").gte("check_in", monthStart).lt("check_in", nextMonthStart)
      : Promise.resolve({ data: [] as { total: number }[] }),
    staff.role === "owner"
      ? db.from("orders").select("total").eq("status", "delivered").gte("created_at", monthStart)
      : Promise.resolve({ data: [] as { total: number }[] }),
  ]);

  const lowStock = ((products.data ?? []) as Product[]).filter((p) => p.stock <= p.low_stock_at).sort((a, b) => a.stock - b.stock);
  const inHouse = Object.entries(occupancy).reduce((n, [, v]) => n + v, 0);
  const bookingRevenue = (monthBookings.data ?? []).reduce((n, b) => n + b.total, 0);
  const shopRevenue = (monthOrders.data ?? []).reduce((n, o) => n + o.total, 0);
  const monthName = new Date(today + "T00:00:00").toLocaleDateString("en-GB", { month: "long" });

  const occ = speciesList.map((s) => ({ name: speciesInfo[s].plural, used: occupancy[s] ?? 0, cap: speciesInfo[s].capacity }));

  return (
    <>
      <div className="mb-8">
        <p className="text-sm text-muted">{new Date(today + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{greeting()}, {staff.name.split(" ")[0]} 👋</h1>
      </div>

      {denied && (
        <p className="mb-6 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">That page is for owners only. Ask the owner if you need access.</p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Arriving today" value={arrivals.data?.length ?? 0} Icon={LogIn} href="/admin/bookings?view=today" />
        <StatCard label="Leaving today" value={departures.data?.length ?? 0} Icon={LogOut} href="/admin/bookings?view=today" />
        <StatCard label="Pets in house" value={inHouse} hint="Staying tonight" Icon={BedDouble} />
        <StatCard label="Awaiting confirmation" value={pending.count ?? 0} Icon={CalendarClock} href="/admin/bookings?status=pending" tone={(pending.count ?? 0) > 0 ? "alert" : "default"} />
        <StatCard label="New shop orders" value={newOrders.count ?? 0} Icon={ShoppingCart} href="/admin/orders?status=new" tone={(newOrders.count ?? 0) > 0 ? "alert" : "default"} />
        <StatCard label="Low / out of stock" value={lowStock.length} Icon={Package} href="/admin/products?filter=low" tone={lowStock.length > 0 ? "alert" : "default"} />
        <StatCard label="Unread messages" value={unread.count ?? 0} Icon={Inbox} href="/admin/messages" />
        {staff.role === "owner" ? (
          <StatCard label={`${monthName} revenue`} value={currency(bookingRevenue + shopRevenue)} hint={`Stays ${currency(bookingRevenue)} · Shop ${currency(shopRevenue)}`} Icon={Wallet} tone="brand" />
        ) : (
          <StatCard label="Next 7 days" value={upcoming.data?.length ?? 0} hint="Upcoming arrivals" Icon={CalendarDays} href="/admin/bookings?view=upcoming" />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Today's movements" href="/admin/bookings?view=today" />
            <MovementList arrivals={(arrivals.data ?? []) as BookingRow[]} departures={(departures.data ?? []) as BookingRow[]} />
          </Card>
          <Card>
            <CardHeader title="Arriving in the next 7 days" href="/admin/bookings?view=upcoming" />
            {(upcoming.data ?? []).length === 0 ? (
              <Empty Icon={CalendarDays} title="No arrivals this week" />
            ) : (
              <ul className="divide-y divide-black/5">
                {(upcoming.data as BookingRow[]).map((b) => (
                  <li key={b.id}>
                    <Link href={`/admin/bookings/${b.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-cream/60">
                      <span className="w-14 text-center">
                        <span className="block text-lg font-bold leading-none">{b.check_in.slice(8)}</span>
                        <span className="text-[10px] uppercase text-muted">{shortDate(b.check_in).split(" ")[1]}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{b.pet_name} <span className="text-muted">· {b.owner_name}</span></span>
                        <span className="text-xs text-muted">{describeLines(b.pet_lines) || `${b.pets} pet${b.pets === 1 ? "" : "s"}`} · until {shortDate(b.check_out)}</span>
                      </span>
                      <BookingBadge status={b.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Staying tonight" />
            <ul className="space-y-4 p-5">
              {occ.map((o) => {
                const pct = o.cap ? Math.min(100, Math.round((o.used / o.cap) * 100)) : null;
                return (
                  <li key={o.name}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium">{o.name}</span>
                      <span className="tabular-nums text-muted">{o.cap ? `${o.used}/${o.cap}` : o.used}</span>
                    </div>
                    {pct !== null && (
                      <div className="h-2 overflow-hidden rounded-full bg-black/5">
                        <div className={`h-full rounded-full ${pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Stock alerts" href="/admin/products?filter=low" />
            {lowStock.length === 0 ? (
              <Empty Icon={Package} title="Everything's well stocked" />
            ) : (
              <ul className="divide-y divide-black/5">
                {lowStock.slice(0, 6).map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-cream/60">
                      <span className="flex min-w-0 items-center gap-2">
                        <AlertTriangle className={`size-4 shrink-0 ${p.stock === 0 ? "text-red-500" : "text-amber-500"}`} />
                        <span className="truncate">{p.name}</span>
                      </span>
                      <span className={`shrink-0 font-semibold ${p.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader title="Latest shop orders" href="/admin/orders" />
            {(orders.data ?? []).length === 0 ? (
              <Empty Icon={ShoppingCart} title="No orders yet" />
            ) : (
              <ul className="divide-y divide-black/5">
                {(orders.data as OrderRow[]).map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-cream/60">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{o.customer_name}</span>
                        <span className="text-xs text-muted">{o.ref} · {dateTime(o.created_at)}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <span className="font-semibold">{currency(o.total)}</span>
                        <OrderBadge status={o.status} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        Customers send bookings and orders to WhatsApp <a href={site.phoneHref} className="font-medium text-ink">{site.phone}</a>. Open any booking to reply with one tap.
      </p>
    </>
  );
}

function MovementList({ arrivals, departures }: { arrivals: BookingRow[]; departures: BookingRow[] }) {
  const rows = [
    ...arrivals.map((b) => ({ b, kind: "in" as const })),
    ...departures.map((b) => ({ b, kind: "out" as const })),
  ];
  if (rows.length === 0) return <Empty Icon={CalendarDays} title="No check-ins or check-outs today" text="Enjoy the calm! 🐾" />;
  return (
    <ul className="divide-y divide-black/5">
      {rows.map(({ b, kind }) => (
        <li key={kind + b.id}>
          <Link href={`/admin/bookings/${b.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-cream/60">
            <span className={`grid size-9 shrink-0 place-items-center rounded-full ${kind === "in" ? "bg-emerald-50 text-emerald-600" : "bg-sky-50 text-sky-600"}`}>
              {kind === "in" ? <LogIn className="size-4" /> : <LogOut className="size-4" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{b.pet_name} <span className="font-normal text-muted">({describeLines(b.pet_lines) || b.species})</span></span>
              <span className="text-xs text-muted">{b.owner_name} · {b.phone}</span>
            </span>
            <BookingBadge status={b.status} />
            <ArrowRight className="size-4 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<Skeleton />}>
      {searchParams.then((sp) => <Dashboard denied={sp.denied === "1"} />)}
    </Suspense>
  );
}
