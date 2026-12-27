"use client";

import { useMemo, useSyncExternalStore } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  qty: number;
  stock: number;
};

const KEY = "biggybone:cart";
const CHANGE = "biggybone:cart-change";
const OPEN = "biggybone:cart-open";

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};
const parse = (raw: string): CartItem[] => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const write = (items: CartItem[]) => {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE));
};
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE, cb);
  };
};

/** Asks the navbar's cart drawer to open (used after "Add to cart"). */
export const openCart = () => window.dispatchEvent(new Event(OPEN));
export const onOpenCart = (cb: () => void) => {
  window.addEventListener(OPEN, cb);
  return () => window.removeEventListener(OPEN, cb);
};

const clamp = (qty: number, stock: number) => Math.max(1, Math.min(qty, stock, 50));

export function useCart() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const items = useMemo(() => parse(raw), [raw]);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);

  return {
    items,
    count,
    subtotal,
    add: (item: Omit<CartItem, "qty">, qty = 1) => {
      const list = parse(read());
      const existing = list.find((i) => i.productId === item.productId);
      if (existing) {
        existing.qty = clamp(existing.qty + qty, item.stock);
        Object.assign(existing, { ...item, qty: existing.qty });
      } else list.push({ ...item, qty: clamp(qty, item.stock) });
      write(list);
    },
    setQty: (productId: string, qty: number) =>
      write(parse(read()).map((i) => (i.productId === productId ? { ...i, qty: clamp(qty, i.stock) } : i))),
    remove: (productId: string) => write(parse(read()).filter((i) => i.productId !== productId)),
    clear: () => write([]),
  };
}
