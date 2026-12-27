import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { currency } from "@/lib/pricing";
import { AddToCartButton } from "./AddToCart";

export function StockBadge({ p, className = "" }: { p: Pick<Product, "stock" | "low_stock_at">; className?: string }) {
  if (p.stock <= 0) return <span className={`rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-semibold text-white ${className}`}>Sold out</span>;
  if (p.stock <= p.low_stock_at)
    return <span className={`rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-amber-800 ${className}`}>Only {p.stock} left</span>;
  return null;
}

export function ProductCard({ p }: { p: Product }) {
  const sale = p.compare_at_price && p.compare_at_price > p.price;
  return (
    <article className="group flex h-full flex-col rounded-[1.5rem] bg-white p-2.5 transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
      <Link href={`/shop/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-[1.1rem] bg-sand">
        {p.image_url && (
          <Image src={p.image_url} alt={p.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {sale && <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold text-white">Sale</span>}
          <StockBadge p={p} />
        </div>
      </Link>
      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{p.category}</p>
        <Link href={`/shop/${p.slug}`} className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug hover:text-brand sm:text-base">
          {p.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="leading-tight">
            <span className="block font-bold text-brand sm:text-lg">{currency(p.price)}</span>
            {sale && <span className="text-xs text-muted line-through">{currency(p.compare_at_price!)}</span>}
          </p>
          <AddToCartButton product={p} compact />
        </div>
      </div>
    </article>
  );
}
