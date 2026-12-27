import { site } from "./data";
import { currency, nightsBetween } from "./pricing";
import { DEPOSIT_RATE, describeLines, extraName, foodShort } from "./rates";
import type { BookingRow, BookingStatus, OrderRow, OrderStatus } from "./types";

/** Normalises Nigerian numbers to wa.me format: 0803… / +234 803… → 234803… */
export function toWhatsAppNumber(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length === 11) d = "234" + d.slice(1);
  if (d.length === 10 && /^[789]/.test(d)) d = "234" + d;
  return d;
}

export function waLink(text: string, phone: string = site.whatsapp) {
  return `https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(text)}`;
}

/** Joins message lines, dropping empty optional lines and doubled/trailing blanks. */
const join = (lines: (string | false | null | undefined)[]) =>
  lines
    .filter((l): l is string => typeof l === "string")
    .filter((l, i, a) => !(l === "" && (a[i - 1] === "" || i === a.length - 1)))
    .join("\n");

const day = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export type BookingSummary = {
  ref: string;
  checkIn: string;
  checkOut: string;
  /** e.g. "2 × Medium dog, 1 × Cat (own food)" */
  pets: string;
  petName: string;
  breed?: string | null;
  ownerName: string;
  phone: string;
  total: number;
  deposit: number;
  discount?: number;
  extras?: string[];
  notes?: string | null;
};

const nightsText = (b: Pick<BookingSummary, "checkIn" | "checkOut">) => {
  const n = nightsBetween(b.checkIn, b.checkOut);
  return `${n} night${n === 1 ? "" : "s"}`;
};

/** Customer → BiggyBone: sent right after booking. */
export function bookingMessageForBusiness(b: BookingSummary) {
  return join([
    `🐾 *New booking ${b.ref}*`,
    ``,
    `*Pets:* ${b.pets}`,
    `*Name${b.petName.includes("&") || b.petName.includes(",") ? "s" : ""}:* ${b.petName}${b.breed ? ` (${b.breed})` : ""}`,
    `*Dates:* ${day(b.checkIn)} → ${day(b.checkOut)} (${nightsText(b)})`,
    `*Total:* ${currency(b.total)}${b.discount ? ` (incl. ${currency(b.discount)} new-client discount)` : ""}`,
    `*Deposit (70%):* ${currency(b.deposit)}`,
    b.extras?.length ? `*Extras requested:* ${b.extras.map(extraName).join(", ")}` : null,
    ``,
    `*Owner:* ${b.ownerName} · ${b.phone}`,
    b.notes && `*Notes:* ${b.notes}`,
    ``,
    `Please confirm my booking and send the deposit payment details. Thank you!`,
  ]);
}

const bookingStatusText: Record<BookingStatus, string> = {
  pending: "we've received your booking and will confirm it shortly",
  confirmed: "your booking is *confirmed* 🎉 We can't wait to meet",
  checked_in: "has checked in safely and is settling in nicely 🏡 We'll send updates soon",
  checked_out: "is all packed up. Thank you for staying with BiggyBone! 💛",
  cancelled: "your booking has been cancelled. Reply here if you'd like to rebook",
};

/** BiggyBone → customer, from the admin page. */
export function bookingMessageForCustomer(b: BookingSummary, status: BookingStatus, origin?: string) {
  const first = b.ownerName.split(" ")[0];
  const line =
    status === "checked_in" || status === "checked_out"
      ? `${b.petName} ${bookingStatusText[status]}.`
      : status === "confirmed"
        ? `${bookingStatusText[status]} ${b.petName}.`
        : `${bookingStatusText[status]}.`;
  return [
    `Hi ${first}, this is ${site.name} 🐾`,
    ``,
    line.charAt(0).toUpperCase() + line.slice(1),
    ``,
    `*Ref:* ${b.ref}`,
    `*Pets:* ${b.pets}`,
    `*Dates:* ${day(b.checkIn)} → ${day(b.checkOut)} (${nightsText(b)})`,
    `*Total:* ${currency(b.total)}`,
    ...(status === "checked_out" && origin
      ? [``, `How was ${b.petName}'s stay? We'd love your review (it takes a minute):`, reviewLink(origin, b.ref)]
      : []),
  ].join("\n");
}

/** Page where the customer rates their stay, with the booking ref filled in. */
export const reviewLink = (origin: string, ref: string) => `${origin}/review?ref=${encodeURIComponent(ref)}`;

/** BiggyBone → customer: asks for the 70% deposit. */
export function depositRequestMessage(b: BookingSummary) {
  const first = b.ownerName.split(" ")[0];
  return [
    `Hi ${first}, this is ${site.name} 🐾`,
    ``,
    `To secure ${b.petName}'s stay (${day(b.checkIn)} → ${day(b.checkOut)}), please pay the 70% deposit of *${currency(b.deposit)}*.`,
    `The balance of ${currency(b.total - b.deposit)} is due before or at check-in.`,
    ``,
    `*Ref:* ${b.ref}`,
    `*Total:* ${currency(b.total)}`,
  ].join("\n");
}

export type OrderSummary = {
  ref: string;
  customerName: string;
  phone: string;
  deliveryMethod: "pickup" | "delivery";
  address?: string | null;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes?: string | null;
};

const itemLines = (o: OrderSummary) => o.items.map((i) => `• ${i.qty} × ${i.name}: ${currency(i.price * i.qty)}`);

export function orderMessageForBusiness(o: OrderSummary) {
  return join([
    `🛍️ *New shop order ${o.ref}*`,
    ``,
    ...itemLines(o),
    ``,
    `Subtotal: ${currency(o.subtotal)}`,
    o.deliveryMethod === "delivery" ? `Delivery: ${o.deliveryFee ? currency(o.deliveryFee) : "Free"}` : `Pickup at the hub`,
    `*Total: ${currency(o.total)}* (pay on delivery)`,
    ``,
    `*Name:* ${o.customerName} · ${o.phone}`,
    o.deliveryMethod === "delivery" && o.address && `*Address:* ${o.address}`,
    o.notes && `*Notes:* ${o.notes}`,
  ]);
}

const orderStatusText: Record<OrderStatus, string> = {
  new: "we've received your order and will confirm it shortly",
  confirmed: "your order is *confirmed* and being packed 📦",
  out_for_delivery: "your order is *on its way* 🛵 Please keep your phone close",
  delivered: "your order has been delivered. Thank you for shopping with us 💛",
  cancelled: "your order has been cancelled. Reply here if you have any questions",
};

export function orderMessageForCustomer(o: OrderSummary, status: OrderStatus) {
  const first = o.customerName.split(" ")[0];
  const text = orderStatusText[status];
  return [
    `Hi ${first}, this is ${site.name} 🐾`,
    ``,
    text.charAt(0).toUpperCase() + text.slice(1) + ".",
    ``,
    `*Order:* ${o.ref}`,
    ...itemLines(o),
    `*Total:* ${currency(o.total)}`,
  ].join("\n");
}

export const summaryOfBooking = (b: BookingRow): BookingSummary => ({
  ref: b.ref,
  checkIn: b.check_in,
  checkOut: b.check_out,
  pets: `${describeLines(b.pet_lines) || `${b.pets} pet${b.pets === 1 ? "" : "s"}`} (${foodShort[b.food] ?? "our food"})`,
  petName: b.pet_name,
  breed: b.breed,
  ownerName: b.owner_name,
  phone: b.phone,
  total: b.total,
  deposit: b.deposit || Math.round(b.total * DEPOSIT_RATE),
  discount: b.discount,
  extras: b.add_ons,
  notes: b.notes,
});

export const summaryOfOrder = (o: OrderRow): OrderSummary => ({
  ref: o.ref,
  customerName: o.customer_name,
  phone: o.phone,
  deliveryMethod: o.delivery_method,
  address: o.address,
  items: o.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
  subtotal: o.subtotal,
  deliveryFee: o.delivery_fee,
  total: o.total,
  notes: o.notes,
});
