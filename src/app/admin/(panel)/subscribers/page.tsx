import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import { SubscriberTools } from "@/components/admin/CopyEmails";
import { Card, Empty, PageHeader, Skeleton } from "@/components/admin/ui";
import { dateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Subscribers" };

async function Subscribers() {
  await requireStaff();
  const { data, error } = await getServiceClient().from("subscribers").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Newsletter subscribers" sub={`${rows.length} people signed up from the website footer.`} action={rows.length > 0 && <SubscriberTools emails={rows.map((r) => r.email)} />} />
      <Card>
        {rows.length === 0 ? (
          <Empty Icon={Mail} title="No subscribers yet" />
        ) : (
          <ul className="divide-y divide-black/5">
            {rows.map((r) => (
              <li key={r.email} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <a href={`mailto:${r.email}`} className="truncate font-medium hover:text-brand">{r.email}</a>
                <span className="shrink-0 text-xs text-muted">{dateTime(r.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

export default function SubscribersPage() {
  return <Suspense fallback={<Skeleton />}><Subscribers /></Suspense>;
}
