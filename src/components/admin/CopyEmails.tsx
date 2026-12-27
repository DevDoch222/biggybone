"use client";

import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";

export function SubscriberTools({ emails }: { emails: string[] }) {
  const [copied, setCopied] = useState(false);
  const csv = "email\n" + emails.join("\n");
  return (
    <div className="flex gap-2">
      <button
        onClick={async () => {
          await navigator.clipboard.writeText(emails.join(", "));
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-black/10 hover:bg-cream"
      >
        {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy all"}
      </button>
      <a
        href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
        download="biggybone-subscribers.csv"
        className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-black"
      >
        <Download className="size-4" /> Download CSV
      </a>
    </div>
  );
}
