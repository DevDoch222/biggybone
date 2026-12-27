import { PawPrint } from "lucide-react";

export function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand ${className}`}
    >
      <PawPrint className="size-3" aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeading({
  badge,
  title,
  sub,
  align = "center",
}: {
  badge: string;
  title: React.ReactNode;
  sub?: string;
  align?: "center" | "left";
}) {
  const a = align === "center" ? "items-center text-center mx-auto" : "items-start text-left";
  return (
    <div className={`flex max-w-2xl flex-col gap-3 ${a}`}>
      <Badge>{badge}</Badge>
      <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {sub && <p className="text-muted">{sub}</p>}
    </div>
  );
}
