import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { extraName, foodLabel, getRate } from "@/lib/rates";
import { currency, nightsBetween } from "@/lib/pricing";
import { getServiceClient } from "@/lib/supabase/service";
import { siteOrigin } from "@/lib/site-url";
import { bookingStatusLabel, type BookingRow, type BookingStatus } from "@/lib/types";
import { bookingMessageForCustomer, depositRequestMessage, summaryOfBooking } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { BookingStatusSelect, NotesForm, PaymentSelect } from "@/components/admin/Controls";
import { BookingBadge, Card, Skeleton } from "@/components/admin/ui";
import { dateTime, longDate } from "@/components/admin/format";

export const metadata: Metadata = { title: "Booking" };

const UUID = /^[0-9a-f-]{36}$/i;
const FLOW: BookingStatus[] = ["pending", "confirmed", "checked_in", "checked_out"];

async function BookingDetail({ id }: { id: string }) {
  await requireStaff();
  if (!UUID.test(id)) notFound();
  const { data } = await getServiceClient().from("bookings").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const b = data as BookingRow;
  const summary = summaryOfBooking(b);
  const origin = await siteOrigin();
  const nights = nightsBetween(b.check_in, b.check_out);
  const units = `${nights} night${nights === 1 ? "" : "s"}`;
  const subtotal = b.total + b.discount;
  const stepIndex = FLOW.indexOf(b.status);

  const rows: [string, React.ReactNode][] = [
    ["Dates", `${longDate(b.check_in)} → ${longDate(b.check_out)} (${units})`],
    [
      "Pets",
      <ul key="p" className="space-y-0.5">
        {b.pet_lines.length === 0 && <li>{b.pets} pet{b.pets === 1 ? "" : "s"}</li>}
        {b.pet_lines.map((l) => (
          <li key={l.rateId} className="flex justify-between gap-3">
            <span>{l.count} × {getRate(l.rateId)?.name ?? l.rateId} <span className="text-muted">@ {currency(l.unit)}/day</span></span>
            <span className="tabular-nums">{currency(l.unit * l.count * nights)}</span>
          </li>
        ))}
      </ul>,
    ],
    ["Food & supplies", foodLabel[b.food] ?? b.food],
    ["Names / breed", `${b.pet_name}${b.breed ? ` · ${b.breed}` : ""}`],
    ["Age", b.age || "Not given"],
    ["Extras requested", b.add_ons.length ? `${b.add_ons.map(extraName).join(", ")} (quote separately)` : "None"],
    ...(b.discount > 0
      ? ([
          ["Subtotal", currency(subtotal)],
          ["New-client discount", <span key="d" className="text-emerald-700">−{currency(b.discount)}</span>],
        ] as [string, React.ReactNode][])
      : []),
    ["Total", <strong key="t" className="text-brand">{currency(b.total)}</strong>],
    ["Deposit (70%)", currency(b.deposit)],
    ["Balance", currency(b.total - b.deposit)],
    ["Booked", dateTime(b.created_at)],
    ["Last updated", dateTime(b.updated_at)],
  ];

  return (
    <>
      <Link href="/admin/bookings" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All bookings
      </Link>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{b.pet_name}</h1>
            <BookingBadge status={b.status} />
          </div>
          <p className="mt-1 text-sm text-muted">Booking {b.ref}</p>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <BookingStatusSelect id={b.id} status={b.status} />
          <PaymentSelect id={b.id} payment={b.payment} />
        </div>
      </div>

      {b.status !== "cancelled" && (
        <ol className="mb-6 grid grid-cols-4 gap-2">
          {FLOW.map((s, i) => (
            <li key={s}>
              <div className={`h-1.5 rounded-full ${i <= stepIndex ? "bg-brand" : "bg-black/10"}`} />
              <p className={`mt-1.5 text-[11px] font-medium ${i <= stepIndex ? "text-ink" : "text-muted"}`}>{bookingStatusLabel[s]}</p>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card>
            <dl className="divide-y divide-black/5">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-5 py-3 text-sm">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-medium">Owner&apos;s notes</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">{b.notes || "None."}</p>
          </Card>
          <Card className="p-5">
            <NotesForm id={b.id} kind="booking" initial={b.staff_notes} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Owner</p>
            <p className="mt-1 text-lg font-semibold">{b.owner_name}</p>
            <div className="mt-4 space-y-2 text-sm">
              <a href={`tel:${b.phone}`} className="flex items-center gap-2 hover:text-brand"><Phone className="size-4" /> {b.phone}</a>
              <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Your BiggyBone booking ${b.ref}`)}`} className="flex items-center gap-2 break-all hover:text-brand"><Mail className="size-4 shrink-0" /> {b.email}</a>
            </div>
          </Card>
          <Card className="p-5">
            <p className="font-semibold">Message on WhatsApp</p>
            <p className="mt-1 text-xs text-muted">Opens WhatsApp with a ready-made message. Review it, then press send.</p>
            <div className="mt-4 flex flex-col gap-2">
              {b.payment === "unpaid" && b.status !== "cancelled" && (
                <WhatsAppButton size="sm" phone={b.phone} text={depositRequestMessage(summary)}>
                  Request deposit ({currency(b.deposit)})
                </WhatsAppButton>
              )}
              {(["confirmed", "checked_in", "checked_out", "cancelled"] as BookingStatus[]).map((s) => (
                <WhatsAppButton key={s} size="sm" phone={b.phone} text={bookingMessageForCustomer(summary, s, origin)}>
                  {s === "confirmed" ? "Send confirmation" : s === "checked_in" ? "Checked-in update" : s === "checked_out" ? "Thank-you after pickup" : "Cancellation notice"}
                </WhatsAppButton>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function BookingPage({ params }: PageProps<"/admin/bookings/[id]">) {
  return <Suspense fallback={<Skeleton rows={4} />}>{params.then(({ id }) => <BookingDetail id={id} />)}</Suspense>;
}
