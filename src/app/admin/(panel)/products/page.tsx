import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Package, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { currency } from "@/lib/pricing";
import { getServiceClient } from "@/lib/supabase/service";
import type { Product } from "@/lib/types";
import { ActiveToggle, StockAdjuster } from "@/components/admin/Controls";
import { Card, Empty, FilterTabs, PageHeader, SearchBox, Skeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Inventory" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "low", label: "Low stock" },
  { key: "out", label: "Sold out" },
  { key: "hidden", label: "Hidden" },
];

async function Inventory({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const staff = await requireStaff();
  const filter = typeof sp.filter === "string" && FILTERS.some((f) => f.key === sp.filter) ? sp.filter : "all";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase().slice(0, 60) : "";

  const { data, error } = await getServiceClient().from("products").select("*").order("category").order("name");
  if (error) throw error;
  const all = (data ?? []) as Product[];
  const isLow = (p: Product) => p.active && p.stock > 0 && p.stock <= p.low_stock_at;
  const counts = { low: all.filter(isLow).length, out: all.filter((p) => p.active && p.stock === 0).length, hidden: all.filter((p) => !p.active).length };

  const list = all.filter((p) => {
    if (filter === "low" && !(isLow(p) || (p.active && p.stock === 0))) return false;
    if (filter === "out" && !(p.active && p.stock === 0)) return false;
    if (filter === "hidden" && p.active) return false;
    return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  const units = all.reduce((n, p) => n + p.stock, 0);
  const value = all.reduce((n, p) => n + p.stock * p.price, 0);
  const href = (k: string) => `/admin/products?filter=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <>
      {sp.saved === "1" && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">Product saved. The shop updates straight away.</p>}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Products", all.length],
          ["Units in stock", units],
          ["Need restock", counts.low + counts.out],
          staff.role === "owner" ? ["Stock value", currency(value)] : ["Hidden", counts.hidden],
        ].map(([k, v]) => (
          <div key={k as string} className="rounded-2xl border border-black/5 bg-white p-4">
            <p className="text-xs text-muted">{k}</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          active={filter}
          tabs={FILTERS.map((f) => ({ ...f, href: href(f.key), count: f.key === "low" ? counts.low + counts.out : f.key === "out" ? counts.out : f.key === "hidden" ? counts.hidden : undefined }))}
        />
        <SearchBox defaultValue={q} placeholder="Search products" hidden={{ filter }} />
      </div>

      <Card>
        {list.length === 0 ? (
          <Empty Icon={Package} title="No products here" text={filter === "all" ? "Add your first product to open the shop." : "Nothing needs attention. 🎉"} />
        ) : (
          <ul className="divide-y divide-black/5">
            {list.map((p) => (
              <li key={p.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5 ${p.active ? "" : "opacity-60"}`}>
                <Link href={`/admin/products/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {p.image_url && <Image src={p.image_url} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold hover:text-brand">{p.name}</span>
                    <span className="text-xs text-muted">{p.category} · {currency(p.price)}</span>
                    {p.stock === 0 ? (
                      <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">Sold out</span>
                    ) : p.stock <= p.low_stock_at ? (
                      <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Low</span>
                    ) : null}
                  </span>
                </Link>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <StockAdjuster id={p.id} stock={p.stock} lowAt={p.low_stock_at} />
                  <ActiveToggle id={p.id} active={p.active} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="mt-3 text-xs text-muted">Tip: type a number like <strong>24</strong> or <strong>-3</strong> in the +/- box and press Enter to receive a delivery or write off damaged items. The switch hides a product from the shop without deleting it.</p>
    </>
  );
}

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <PageHeader
        title="Inventory"
        sub="Stock goes down automatically when customers order and back up when orders are cancelled."
        action={
          <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
            <Plus className="size-4" /> Add product
          </Link>
        }
      />
      <Suspense fallback={<Skeleton />}>{searchParams.then((sp) => <Inventory sp={sp} />)}</Suspense>
    </>
  );
}
