"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { currency } from "@/lib/pricing";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { items, setQty, remove } = useCart();
  return (
    <ul className="divide-y divide-black/5">
      {items.map((i) => (
        <li key={i.productId} className="flex gap-3 py-4">
          <Link href={`/shop/${i.slug}`} onNavigate={onNavigate} className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-sand">
            {i.image && <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/shop/${i.slug}`} onNavigate={onNavigate} className="line-clamp-2 text-sm font-semibold hover:text-brand">
                {i.name}
              </Link>
              <button onClick={() => remove(i.productId)} className="rounded-full p-1 text-muted hover:bg-cream hover:text-red-600" aria-label={`Remove ${i.name}`}>
                <Trash2 className="size-4" />
              </button>
            </div>
            <p className="text-xs text-muted">{currency(i.price)} each</p>
            <div className="mt-auto flex items-center justify-between pt-2">
              <div className="flex items-center gap-1 rounded-full border border-black/10 p-0.5">
                <button onClick={() => setQty(i.productId, i.qty - 1)} disabled={i.qty <= 1} className="grid size-7 place-items-center rounded-full hover:bg-cream disabled:opacity-40" aria-label="Decrease quantity">
                  <Minus className="size-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-semibold tabular-nums">{i.qty}</span>
                <button onClick={() => setQty(i.productId, i.qty + 1)} disabled={i.qty >= i.stock} className="grid size-7 place-items-center rounded-full hover:bg-cream disabled:opacity-40" aria-label="Increase quantity">
                  <Plus className="size-3.5" />
                </button>
              </div>
              <p className="font-bold">{currency(i.price * i.qty)}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
