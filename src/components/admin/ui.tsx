import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { bookingStatusLabel, orderStatusLabel, type BookingStatus, type OrderStatus } from "@/lib/types";

const bookingTone: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-700 ring-sky-200",
  checked_in: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  checked_out: "bg-black/5 text-ink/70 ring-black/10",
  cancelled: "bg-red-50 text-red-600 ring-red-200",
};
const orderTone: Record<OrderStatus, string> = {
  new: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-700 ring-sky-200",
  out_for_delivery: "bg-violet-50 text-violet-700 ring-violet-200",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-red-50 text-red-600 ring-red-200",
};

export function BookingBadge({ status }: { status: BookingStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${bookingTone[status]}`}>{bookingStatusLabel[status]}</span>;
}
export function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${orderTone[status]}`}>{orderStatusLabel[status]}</span>;
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-black/5 bg-white ${className}`}>{children}</div>;
}

export function CardHeader({ title, href, linkLabel = "View all" }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
      <h2 className="font-semibold">{title}</h2>
      {href && <Link href={href} className="text-xs font-semibold text-brand hover:underline">{linkLabel}</Link>}
    </div>
  );
}

export function StatCard({ label, value, hint, Icon, href, tone = "default" }: { label: string; value: React.ReactNode; hint?: string; Icon: LucideIcon; href?: string; tone?: "default" | "alert" | "brand" }) {
  const toneCls = tone === "alert" ? "bg-amber-50 text-amber-700" : tone === "brand" ? "bg-brand text-white" : "bg-brand-soft text-brand";
  const body = (
    <>
      <span className={`grid size-10 place-items-center rounded-xl ${toneCls}`}><Icon className="size-5" /></span>
      <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{value}</p>
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </>
  );
  const cls = "block rounded-2xl border border-black/5 bg-white p-5 transition";
  return href ? <Link href={href} className={`${cls} hover:border-brand/30 hover:shadow-md`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Empty({ title, text, Icon }: { title: string; text?: string; Icon: LucideIcon }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-cream text-muted"><Icon className="size-6" /></span>
      <p className="mt-3 font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
    </div>
  );
}

/** Pill tabs driven by a search param, plain links so they work without JS. */
export function FilterTabs({ tabs, active }: { tabs: { label: string; href: string; key: string; count?: number }[]; active: string }) {
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" aria-label="Filter">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? "page" : undefined}
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
            t.key === active ? "bg-ink text-white" : "bg-white text-muted ring-1 ring-black/5 hover:text-ink"
          }`}
        >
          {t.label}
          {t.count !== undefined && t.count > 0 && (
            <span className={`rounded-full px-1.5 text-[10px] font-bold ${t.key === active ? "bg-white/20" : "bg-brand-soft text-brand"}`}>{t.count}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function SearchBox({ defaultValue, placeholder, hidden }: { defaultValue?: string; placeholder: string; hidden?: Record<string, string> }) {
  return (
    <form className="flex gap-2" role="search">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <input name="q" defaultValue={defaultValue} placeholder={placeholder} aria-label={placeholder} className="input rounded-full py-2 sm:w-72" />
      <button className="rounded-full bg-ink px-4 text-sm font-semibold text-white hover:bg-black">Search</button>
    </form>
  );
}

export function Pager({ page, pages, makeHref }: { page: number; pages: number; makeHref: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-black/5 px-5 py-3 text-sm">
      <span className="text-muted">Page {page} of {pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link href={makeHref(page - 1)} className="rounded-full px-3 py-1 ring-1 ring-black/10 hover:bg-cream">Previous</Link>}
        {page < pages && <Link href={makeHref(page + 1)} className="rounded-full px-3 py-1 ring-1 ring-black/10 hover:bg-cream">Next</Link>}
      </div>
    </div>
  );
}

export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="h-9 w-56 animate-pulse rounded-xl bg-white" />
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-white" />)}
    </div>
  );
}
