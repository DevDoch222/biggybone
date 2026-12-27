"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { currency } from "@/lib/pricing";
import { shopConfig } from "@/lib/data";
import { buttonClass } from "@/components/ui/Button";
import { CartLines } from "./CartLines";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, count, subtotal } = useCart();
  const toFree = shopConfig.freeDeliveryFrom - subtotal;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[58] bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
              <h2 className="text-lg font-semibold">Your cart {count > 0 && <span className="text-muted">({count})</span>}</h2>
              <button onClick={onClose} className="grid size-10 place-items-center rounded-full bg-white" aria-label="Close cart">
                <X className="size-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-brand"><ShoppingBag className="size-7" /></span>
                <p className="mt-4 font-semibold">Your cart is empty</p>
                <p className="mt-1 text-sm text-muted">Treats, toys and comfy beds are waiting.</p>
                <Link href="/shop" onNavigate={onClose} className={buttonClass("brand", "mt-6")}>Browse the shop</Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5">
                  {toFree > 0 ? (
                    <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-xs">
                      Add <strong className="text-brand">{currency(toFree)}</strong> more for <strong>free Lagos delivery</strong> 🛵
                    </p>
                  ) : (
                    <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">You&apos;ve unlocked free delivery 🎉</p>
                  )}
                  <CartLines onNavigate={onClose} />
                </div>
                <div className="border-t border-black/5 bg-white px-5 py-5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Subtotal</span>
                    <span className="text-xl font-bold">{currency(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">Pay on delivery or pickup. Delivery fee calculated at checkout.</p>
                  <Link href="/cart" onNavigate={onClose} className={buttonClass("brand", "mt-4 w-full py-3")}>Checkout</Link>
                  <Link href="/shop" onNavigate={onClose} className="mt-2 block text-center text-sm font-medium text-muted hover:text-ink">Continue shopping</Link>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
