import type { Metadata } from "next";
import { Suspense } from "react";
import { requireOwner } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import { AddStaffForm, StaffRowActions } from "@/components/admin/StaffForms";
import { Card, PageHeader, Skeleton } from "@/components/admin/ui";
import { dateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Staff" };

async function StaffList() {
  const me = await requireOwner();
  const db = getServiceClient();
  const [{ data: profiles }, { data: users }] = await Promise.all([
    db.from("profiles").select("*").order("created_at"),
    db.auth.admin.listUsers({ perPage: 200 }),
  ]);
  const emailOf = (id: string) => users?.users.find((u) => u.id === id)?.email ?? "";
  const lastSeen = (id: string) => users?.users.find((u) => u.id === id)?.last_sign_in_at;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card>
        <ul className="divide-y divide-black/5">
          {(profiles ?? []).map((p) => {
            const seen = lastSeen(p.id);
            return (
              <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-brand-soft font-bold text-brand">{(p.full_name || "?").charAt(0).toUpperCase()}</span>
                  <span>
                    <span className="block font-semibold">{p.full_name} {p.id === me.id && <span className="text-xs font-normal text-muted">(you)</span>}</span>
                    <span className="text-xs text-muted">{emailOf(p.id)} · {seen ? `last sign-in ${dateTime(seen)}` : "never signed in"}</span>
                  </span>
                </div>
                <StaffRowActions id={p.id} role={p.role} isSelf={p.id === me.id} />
              </li>
            );
          })}
        </ul>
      </Card>
      <AddStaffForm />
    </div>
  );
}

export default function StaffPage() {
  return (
    <>
      <PageHeader title="Staff" sub="Owners see revenue, staff accounts and the activity log. Staff handle bookings, orders, inventory and messages." />
      <Suspense fallback={<Skeleton rows={3} />}><StaffList /></Suspense>
    </>
  );
}
