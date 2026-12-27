import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { describeLines, foodShort } from "@/lib/rates";
import { SpeciesIcon } from "@/components/ui/SpeciesIcon";
import { currency } from "@/lib/pricing";
import { getServiceClient } from "@/lib/supabase/service";
import { siteOrigin } from "@/lib/site-url";
import type { BookingRow, BookingStatus } from "@/lib/types";
import { bookingMessageForCustomer, summaryOfBooking as summaryOf } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { BookingStatusSelect, PaymentSelect } from "@/components/admin/Controls";
import { Card, Empty, FilterTabs, PageHeader, Pager, SearchBox, Skeleton } from "@/components/admin/ui";
import { addDaysISO, ilikeSafe, lagosToday, shortDate } from "@/components/admin/format";

export const metadata: Metadata = { title: "Bookings" };

const PER_PAGE = 25;
const STATUS_TABS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "checked_in", label: "In house" },
  { key: "checked_out", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];
const VIEWS = [
  { key: "all", label: "Any date" },
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Next 7 days" },
];


const petsOf = (b: BookingRow) => `${describeLines(b.pet_lines) || `${b.pets} pet${b.pets === 1 ? "" : "s"}`} · ${foodShort[b.food] ?? ""}`;

async function BookingsTable({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  await requireStaff();
  const origin = await siteOrigin();
  const status = typeof sp.status === "string" && STATUS_TABS.some((t) => t.key === sp.status) ? sp.status : "all";
  const view = typeof sp.view === "string" && VIEWS.some((v) => v.key === sp.view) ? sp.view : "all";
  const q = typeof sp.q === "string" ? ilikeSafe(sp.q) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const today = lagosToday();

  const db = getServiceClient();
  let query = db.from("bookings").select("*", { count: "exact" });
  if (status !== "all") query = query.eq("status", status);
  if (view === "today") query = query.or(`check_in.eq.${today},check_out.eq.${today}`);
  if (view === "upcoming") query = query.gte("check_in", today).lte("check_in", addDaysISO(today, 7));
  if (q) query = query.or(`ref.ilike.%${q}%,pet_name.ilike.%${q}%,owner_name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);
  query = view === "all" ? query.order("created_at", { ascending: false }) : query.order("check_in");
  const { data, count, error } = await query.range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (error) throw error;

  const { data: pendingRows } = await db.from("bookings").select("status").in("status", ["pending", "checked_in"]);
  const counts = (pendingRows ?? []).reduce<Record<string, number>>((m, r) => ((m[r.status] = (m[r.status] ?? 0) + 1), m), {});

  const href = (over: Record<string, string | number>) => {
    const p = new URLSearchParams({ status, view, ...(q ? { q } : {}), page: "1", ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, String(v)])) });
    return `/admin/bookings?${p}`;
  };
  const rows = (data ?? []) as BookingRow[];
  const pages = Math.ceil((count ?? 0) / PER_PAGE);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs active={status} tabs={STATUS_TABS.map((t) => ({ ...t, href: href({ status: t.key }), count: counts[t.key] }))} />
        <SearchBox defaultValue={q} placeholder="Ref, pet, owner, phone…" hidden={{ status, view }} />
      </div>
      <div className="mb-4">
        <FilterTabs active={view} tabs={VIEWS.map((v) => ({ ...v, href: href({ view: v.key }) }))} />
      </div>

      <Card>
        {rows.length === 0 ? (
          <Empty Icon={CalendarDays} title="No bookings found" text={q ? `Nothing matches “${q}”.` : "New bookings from the website appear here."} />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wider text-muted">
                  <tr className="border-b border-black/5">
                    <th className="px-5 py-3 font-medium">Pet & owner</th>
                    <th className="px-3 py-3 font-medium">Stay</th>
                    <th className="px-3 py-3 font-medium">Total</th>
                    <th className="px-3 py-3 font-medium">Payment</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((b) => (
                    <tr key={b.id} className="border-b border-black/5 last:border-0 hover:bg-cream/50">
                      <td className="px-5 py-3">
                        <Link href={`/admin/bookings/${b.id}`} className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                            <SpeciesIcon species={b.species} className="size-4" />
                          </span>
                          <span>
                            <span className="block font-semibold hover:text-brand">{b.pet_name}{b.pets > 1 && <span className="text-muted"> +{b.pets - 1}</span>}</span>
                            <span className="text-xs text-muted">{b.owner_name} · {b.ref}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <span className="block font-medium">{shortDate(b.check_in)} → {shortDate(b.check_out)}</span>
                        <span className="text-xs text-muted">{petsOf(b)}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="block font-semibold">{currency(b.total)}</span>
                        <span className="text-xs text-muted">Deposit {currency(b.deposit)}</span>
                      </td>
                      <td className="px-3 py-3"><PaymentSelect id={b.id} payment={b.payment} compact /></td>
                      <td className="px-3 py-3"><BookingStatusSelect id={b.id} status={b.status as BookingStatus} compact /></td>
                      <td className="px-5 py-3 text-right">
                        <WhatsAppButton size="sm" phone={b.phone} text={bookingMessageForCustomer(summaryOf(b), b.status, origin)}>Message</WhatsAppButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <ul className="divide-y divide-black/5 md:hidden">
              {rows.map((b) => (
                <li key={b.id} className="space-y-3 p-4">
                  <Link href={`/admin/bookings/${b.id}`} className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-semibold">{b.pet_name} <span className="font-normal text-muted">· {b.owner_name}</span></span>
                      <span className="text-xs text-muted">{shortDate(b.check_in)} → {shortDate(b.check_out)} · {petsOf(b)}</span>
                    </span>
                    <span className="font-semibold">{currency(b.total)}</span>
                  </Link>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex flex-wrap gap-2">
                      <BookingStatusSelect id={b.id} status={b.status} compact />
                      <PaymentSelect id={b.id} payment={b.payment} compact />
                    </span>
                    <WhatsAppButton size="sm" phone={b.phone} text={bookingMessageForCustomer(summaryOf(b), b.status, origin)}>Message</WhatsAppButton>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        <Pager page={page} pages={pages} makeHref={(p) => href({ page: p })} />
      </Card>
    </>
  );
}

export default function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <>
      <PageHeader title="Bookings" sub="Confirm requests, check pets in and out, and message owners on WhatsApp." />
      <Suspense fallback={<Skeleton />}>{searchParams.then((sp) => <BookingsTable sp={sp} />)}</Suspense>
    </>
  );
}
