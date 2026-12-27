import type { Metadata } from "next";
import { Suspense } from "react";
import { Inbox, Mail, Phone } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import type { MessageRow } from "@/lib/types";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { HandledToggle } from "@/components/admin/Controls";
import { Card, Empty, FilterTabs, PageHeader, Skeleton } from "@/components/admin/ui";
import { dateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Messages" };

async function Messages({ show }: { show: string }) {
  await requireStaff();
  let q = getServiceClient().from("messages").select("*").order("created_at", { ascending: false }).limit(100);
  if (show === "open") q = q.eq("handled", false);
  if (show === "handled") q = q.eq("handled", true);
  const { data, error } = await q;
  if (error) throw error;
  const rows = (data ?? []) as MessageRow[];

  return (
    <>
      <div className="mb-4">
        <FilterTabs active={show} tabs={[
          { key: "open", label: "Needs reply", href: "/admin/messages?show=open" },
          { key: "handled", label: "Handled", href: "/admin/messages?show=handled" },
          { key: "all", label: "All", href: "/admin/messages?show=all" },
        ]} />
      </div>
      {rows.length === 0 ? (
        <Card><Empty Icon={Inbox} title={show === "open" ? "Inbox zero 🎉" : "No messages"} text="Messages from the website's contact form appear here." /></Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id}>
              <Card className={`p-5 ${m.handled ? "opacity-70" : ""}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold">{m.name} {m.topic && <span className="ml-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">{m.topic}</span>}</p>
                    <p className="text-xs text-muted">{m.ticket} · {dateTime(m.created_at)}</p>
                  </div>
                  <HandledToggle id={m.id} handled={m.handled} />
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-ink/85">{m.message}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/5 pt-4">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: your message to BiggyBone (${m.ticket})`)}`} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ring-1 ring-black/10 hover:bg-cream">
                    <Mail className="size-3.5" /> {m.email}
                  </a>
                  {m.phone && (
                    <>
                      <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ring-1 ring-black/10 hover:bg-cream"><Phone className="size-3.5" /> Call</a>
                      <WhatsAppButton size="sm" phone={m.phone} text={`Hi ${m.name.split(" ")[0]}, this is BiggyBone PetHub 🐾 Thanks for your message about "${m.topic ?? "your enquiry"}".`}>WhatsApp</WhatsAppButton>
                    </>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <PageHeader title="Messages" sub="Enquiries from the contact form." />
      <Suspense fallback={<Skeleton />}>
        {searchParams.then((sp) => <Messages show={sp.show === "handled" || sp.show === "all" ? sp.show : "open"} />)}
      </Suspense>
    </>
  );
}
