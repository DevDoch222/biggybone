import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Variant = "brand" | "dark" | "outline" | "light";

const styles: Record<Variant, string> = {
  brand: "bg-brand text-white hover:bg-brand-dark shadow-lg shadow-brand/20",
  dark: "bg-ink text-white hover:bg-black",
  outline: "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-white",
  light: "bg-white text-ink hover:bg-cream",
};

export function buttonClass(variant: Variant = "brand", extra = "") {
  return `group inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 ${styles[variant]} ${extra}`;
}

export function ButtonLink({
  href,
  children,
  variant = "brand",
  className = "",
  arrow = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  arrow?: boolean;
}) {
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
      {arrow && (
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      )}
    </Link>
  );
}
