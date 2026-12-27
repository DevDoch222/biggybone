import type { Metadata } from "next";
import { Checkout } from "@/components/shop/Checkout";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Cart & Checkout", description: "Review your cart and place your order. Pay on delivery." };

export default function CartPage() {
  return (
    <section className="container-x pb-10 pt-8">
      <div className="mb-10 flex flex-col items-center text-center">
        <Badge>Pay on delivery</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">Checkout</h1>
        <p className="mt-3 max-w-md text-muted">Place your order, then send it to us on WhatsApp. We&apos;ll confirm and deliver.</p>
      </div>
      <Checkout />
    </section>
  );
}
