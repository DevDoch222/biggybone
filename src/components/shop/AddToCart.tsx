"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { openCart, useCart } from "@/lib/cart-store";
import type { Product } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";

const toItem = (p: Product) => ({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image_url, stock: p.stock });

/** Small round "+" on product cards, or a full button with quantity on the product page. */
export function AddToCartButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { items, add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.productId === product.id)?.qty ?? 0;
  const left = Math.max(0, product.stock - inCart);
  const soldOut = product.stock <= 0;

  const onAdd = () => {
    add(toItem(product), compact ? 1 : qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
    if (!compact) openCart();
  };

  if (compact) {
    return (
      <button
        onClick={onAdd}
        disabled={soldOut || left === 0}
        aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-brand active:scale-90 disabled:bg-black/10 disabled:text-muted"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={added ? "ok" : "add"} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
            {added ? <Check className="size-4" /> : <Plus className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-1 rounded-full border border-black/10 bg-white p-1">
        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="grid size-9 place-items-center rounded-full hover:bg-cream disabled:opacity-40" aria-label="Decrease quantity">
          <Minus className="size-4" />
        </button>
        <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
        <button type="button" onClick={() => setQty((q) => Math.min(Math.max(1, left), q + 1))} disabled={qty >= left} className="grid size-9 place-items-center rounded-full hover:bg-cream disabled:opacity-40" aria-label="Increase quantity">
          <Plus className="size-4" />
        </button>
      </div>
      <button onClick={onAdd} disabled={soldOut || left === 0} className={buttonClass("dark", "flex-1 px-6 py-3")}>
        {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
        {soldOut ? "Sold out" : left === 0 ? "All in your cart" : added ? "Added!" : "Add to cart"}
      </button>
    </div>
  );
}
