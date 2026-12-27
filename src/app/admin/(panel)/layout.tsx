import { Suspense } from "react";
import { requireStaff } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import { Sidebar, type NavCounts } from "@/components/admin/Sidebar";

async function navCounts(): Promise<NavCounts> {
  const db = getServiceClient();
  const [bookings, orders, messages, products] = await Promise.all([
    db.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.from("messages").select("id", { count: "exact", head: true }).eq("handled", false),
    db.from("products").select("stock, low_stock_at").eq("active", true),
  ]);
  return {
    bookings: bookings.count ?? 0,
    orders: orders.count ?? 0,
    messages: messages.count ?? 0,
    lowStock: (products.data ?? []).filter((p) => p.stock <= p.low_stock_at).length,
  };
}

async function Frame({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const counts = await navCounts();
  return (
    <>
      <Sidebar staff={staff} counts={counts} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">{children}</main>
      </div>
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="lg:pl-64">
          <div className="fixed inset-y-0 left-0 hidden w-64 bg-ink lg:block" />
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-10 sm:px-6">
            <div className="h-9 w-64 animate-pulse rounded-xl bg-white" />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-white" />)}
            </div>
          </div>
        </div>
      }
    >
      <Frame>{children}</Frame>
    </Suspense>
  );
}
