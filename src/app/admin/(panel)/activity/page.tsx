import type { Metadata } from "next";
import { Suspense } from "react";
import { Activity } from "lucide-react";
import { requireOwner } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import type { ActivityRow } from "@/lib/types";
import { Card, Empty, PageHeader, Skeleton } from "@/components/admin/ui";
import { dateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Activity log" };

const describe = (a: ActivityRow) => {
  const d = a.details ?? {};
  switch (a.action) {
    case "booking.status": return `set booking ${a.entity_id} to “${String(d.status).replace("_", " ")}”`;
    case "booking.payment": return `marked booking ${a.entity_id} as “${d.payment === "deposit" ? "deposit paid" : d.payment === "paid" ? "paid in full" : "unpaid"}”`;
    case "booking.notes": return `updated notes on booking ${a.entity_id}`;
    case "order.status": return `moved order ${a.entity_id} from ${String(d.from).replaceAll("_", " ")} to ${String(d.to).replaceAll("_", " ")}`;
    case "order.notes": return `updated notes on order ${a.entity_id}`;
    case "product.create": return `added product ${a.entity_id}`;
    case "product.update": return `edited product ${a.entity_id}`;
    case "product.stock": return `${Number(d.delta) > 0 ? "added" : "removed"} ${Math.abs(Number(d.delta))} × ${a.entity_id} (now ${d.stock})`;
    case "product.hide": return `hid ${a.entity_id} from the shop`;
    case "product.show": return `made ${a.entity_id} visible in the shop`;
    case "product.delete": return `deleted product ${a.entity_id}`;
    case "message.handled": return `marked message ${a.entity_id} as handled`;
    case "message.reopened": return `reopened message ${a.entity_id}`;
    case "review.hide": return `hid the review from ${a.entity_id}`;
    case "review.show": return `showed the review from ${a.entity_id} on the website`;
    case "staff.add": return `gave ${a.entity_id} ${d.role} access`;
    case "staff.role": return `changed ${a.entity_id}'s role to ${d.role}`;
    case "staff.remove": return `removed ${a.entity_id}'s access`;
    default: return `${a.action} ${a.entity_id ?? ""}`;
  }
};

async function Log() {
  await requireOwner();
  const { data, error } = await getServiceClient().from("activity_log").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  const rows = (data ?? []) as ActivityRow[];
  return (
    <Card>
      {rows.length === 0 ? (
        <Empty Icon={Activity} title="No activity yet" text="Every change staff make in the admin is recorded here." />
      ) : (
        <ul className="divide-y divide-black/5">
          {rows.map((a) => (
            <li key={a.id} className="flex items-start justify-between gap-4 px-5 py-3 text-sm">
              <p><strong>{a.actor_name}</strong> {describe(a)}</p>
              <span className="shrink-0 text-xs text-muted">{dateTime(a.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function ActivityPage() {
  return (
    <>
      <PageHeader title="Activity log" sub="The last 200 changes made by staff." />
      <Suspense fallback={<Skeleton />}><Log /></Suspense>
    </>
  );
}
