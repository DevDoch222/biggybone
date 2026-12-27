import { revalidateTag } from "next/cache";
import { limitRequest } from "@/lib/rate-limit";
import { shopConfig } from "@/lib/data";
import { apiError } from "@/lib/api";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail, isFilled, isPhone, makeRef } from "@/lib/validate";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const limited = await limitRequest(request, "order");
  if (limited) return limited;

  const b = await request.json().catch(() => null);
  if (!b || typeof b !== "object") return Response.json({ error: "Invalid request" }, { status: 400 });

  const errors: Record<string, string> = {};
  const delivery = b.deliveryMethod === "delivery";
  if (!isFilled(b.customerName, 2)) errors.customerName = "Please enter your name.";
  if (!isPhone(b.phone)) errors.phone = "Please enter a valid phone number.";
  if (b.email && !isEmail(b.email)) errors.email = "That email doesn't look right.";
  if (delivery && !isFilled(b.address, 8)) errors.address = "Please enter your full delivery address.";

  const items: { product_id: string; qty: number }[] = Array.isArray(b.items)
    ? b.items
        .filter((i: { productId?: unknown; qty?: unknown }) => typeof i?.productId === "string" && UUID.test(i.productId))
        .map((i: { productId: string; qty: unknown }) => ({ product_id: i.productId, qty: Math.floor(Number(i.qty)) }))
        .filter((i: { qty: number }) => i.qty >= 1 && i.qty <= 50)
    : [];
  if (items.length === 0 || items.length > 30) errors.items = "Your cart is empty.";
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  try {
    const db = getServiceClient();

    // Delivery fee depends on the subtotal at current prices.
    const { data: prices, error: pErr } = await db.from("products").select("id, price").in("id", items.map((i) => i.product_id));
    if (pErr) throw pErr;
    const subtotal = items.reduce((s, i) => s + (prices?.find((p) => p.id === i.product_id)?.price ?? 0) * i.qty, 0);
    const deliveryFee = delivery && subtotal < shopConfig.freeDeliveryFrom ? shopConfig.deliveryFee : 0;

    const { data, error } = await db.rpc("place_order", {
      p_ref: makeRef("ORD"),
      p_customer_name: str(b.customerName, 120),
      p_phone: str(b.phone, 40),
      p_email: str(b.email, 200).toLowerCase(),
      p_delivery_method: delivery ? "delivery" : "pickup",
      p_address: delivery ? str(b.address, 500) : "",
      p_notes: str(b.notes, 1000),
      p_delivery_fee: deliveryFee,
      p_items: items,
    });

    if (error) {
      const msg = error.message ?? "";
      if (msg.includes("OUT_OF_STOCK:")) {
        const name = msg.split("OUT_OF_STOCK:")[1]?.trim();
        return Response.json({ error: `Sorry, we don't have enough "${name}" in stock any more. Please reduce the quantity or remove it.`, stock: true }, { status: 409 });
      }
      if (msg.includes("UNAVAILABLE:")) {
        return Response.json({ error: "One of the items in your cart is no longer available. Please remove it and try again.", stock: true }, { status: 409 });
      }
      throw error;
    }

    revalidateTag("products", "max");
    return Response.json({ order: data }, { status: 201 });
  } catch (err) {
    return apiError(err, "We couldn't place your order. Please try again or WhatsApp us.");
  }
}
