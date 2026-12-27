"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { requireOwner, requireStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { shopConfig } from "@/lib/data";
import { createSessionClient } from "@/lib/supabase/session";
import { getServiceClient } from "@/lib/supabase/service";
import { isEmail } from "@/lib/validate";
import { clientIp, rateLimit, waitText } from "@/lib/rate-limit";
import type { BookingStatus, OrderStatus, PaymentStatus, Role } from "@/lib/types";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };
const fail = (error: string): ActionResult => ({ ok: false, error });

const BOOKING_STATUSES: BookingStatus[] = ["pending", "confirmed", "checked_in", "checked_out", "cancelled"];
const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "out_for_delivery", "delivered", "cancelled"];
const text = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const int = (fd: FormData, k: string) => {
  const raw = String(fd.get(k) ?? "").replace(/[,\s₦]/g, "");
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.round(n) : NaN;
};
const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

// ───────────────────────── Auth ─────────────────────────

export async function signIn(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const email = text(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!isEmail(email) || !password) return fail("Enter your email and password.");

  // Slow down password guessing: per IP and per account.
  const ip = clientIp(await headers());
  for (const r of [await rateLimit("loginIp", ip), await rateLimit("loginEmail", email)]) {
    if (!r.ok) return fail(`Too many sign-in attempts. Please wait ${waitText(r.retryAfter)} and try again.`);
  }

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return fail("Wrong email or password.");

  const { data: profile } = await getServiceClient().from("profiles").select("id").eq("id", data.user.id).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return fail("This account doesn't have admin access. Ask the owner to add you as staff.");
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ───────────────────────── Bookings ─────────────────────────

export async function setBookingStatus(id: string, status: BookingStatus): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!BOOKING_STATUSES.includes(status)) return fail("Unknown status.");
  const { data, error } = await getServiceClient().from("bookings").update({ status }).eq("id", id).select("ref").single();
  if (error) return fail("Couldn't update the booking.");
  await logActivity(staff, "booking.status", "booking", data.ref, { status });
  refresh();
  return { ok: true, message: "Booking updated" };
}

const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "deposit", "paid"];

export async function setBookingPayment(id: string, payment: PaymentStatus): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!PAYMENT_STATUSES.includes(payment)) return fail("Unknown payment status.");
  const { data, error } = await getServiceClient().from("bookings").update({ payment }).eq("id", id).select("ref").single();
  if (error) return fail("Couldn't update the payment.");
  await logActivity(staff, "booking.payment", "booking", data.ref, { payment });
  refresh();
  return { ok: true, message: "Payment updated" };
}

export async function saveBookingNotes(id: string, notes: string): Promise<ActionResult> {
  const staff = await requireStaff();
  const { data, error } = await getServiceClient()
    .from("bookings")
    .update({ staff_notes: notes.trim().slice(0, 4000) || null })
    .eq("id", id)
    .select("ref")
    .single();
  if (error) return fail("Couldn't save notes.");
  await logActivity(staff, "booking.notes", "booking", data.ref);
  refresh();
  return { ok: true, message: "Notes saved" };
}

// ───────────────────────── Orders ─────────────────────────

export async function setOrderStatus(id: string, status: OrderStatus): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!ORDER_STATUSES.includes(status)) return fail("Unknown status.");
  const db = getServiceClient();

  const { data: current, error: readErr } = await db.from("orders").select("ref, status").eq("id", id).single();
  if (readErr) return fail("Order not found.");
  if (current.status === "cancelled" && status !== "cancelled") {
    return fail("Cancelled orders can't be reopened. Their stock was returned to inventory. Create a new order instead.");
  }

  if (status === "cancelled") {
    // Puts the items back on the shelf exactly once.
    const { error } = await db.rpc("cancel_order", { p_order_id: id });
    if (error) return fail("Couldn't cancel the order.");
    updateTag("products");
  } else {
    const { error } = await db.from("orders").update({ status }).eq("id", id);
    if (error) return fail("Couldn't update the order.");
  }
  await logActivity(staff, "order.status", "order", current.ref, { from: current.status, to: status });
  refresh();
  return { ok: true, message: status === "cancelled" ? "Order cancelled and stock returned" : "Order updated" };
}

export async function saveOrderNotes(id: string, notes: string): Promise<ActionResult> {
  const staff = await requireStaff();
  const { data, error } = await getServiceClient()
    .from("orders")
    .update({ staff_notes: notes.trim().slice(0, 4000) || null })
    .eq("id", id)
    .select("ref")
    .single();
  if (error) return fail("Couldn't save notes.");
  await logActivity(staff, "order.notes", "order", data.ref);
  refresh();
  return { ok: true, message: "Notes saved" };
}

// ───────────────────────── Products / inventory ─────────────────────────

const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export async function saveProduct(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const staff = await requireStaff();
  const db = getServiceClient();
  const id = text(fd, "id", 64);

  const name = text(fd, "name", 120);
  const slug = slugify(text(fd, "slug", 80) || name);
  const category = text(fd, "category", 60);
  const price = int(fd, "price");
  const compare = int(fd, "compare_at_price");
  const stock = int(fd, "stock");
  const lowAt = int(fd, "low_stock_at");

  if (name.length < 2) return fail("Give the product a name.");
  if (!slug) return fail("The URL name can only use letters, numbers and dashes.");
  if (!shopConfig.categories.includes(category)) return fail("Choose a category.");
  if (price === null || Number.isNaN(price) || price < 0) return fail("Enter a valid price.");
  if (compare !== null && (Number.isNaN(compare) || compare < 0)) return fail("Enter a valid 'was' price or leave it empty.");
  if (stock === null || Number.isNaN(stock) || stock < 0) return fail("Enter how many are in stock (0 or more).");
  if (lowAt === null || Number.isNaN(lowAt) || lowAt < 0) return fail("Enter a low-stock alert level (0 or more).");

  let image_url = text(fd, "image_url", 1000) || null;
  if (image_url && !/^https:\/\//i.test(image_url) && !image_url.startsWith("/")) return fail("The image link must start with https://");
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    // Photos only: no SVG (it can carry scripts) or other file types.
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return fail("The photo must be a JPG, PNG, WebP or GIF.");
    if (file.size > MAX_IMAGE) return fail("The photo must be under 5 MB.");
    const path = `${slug}-${Date.now()}.${ext}`;
    const { error: upErr } = await db.storage.from("products").upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) return fail("Couldn't upload the photo. Please try again.");
    image_url = db.storage.from("products").getPublicUrl(path).data.publicUrl;
  }

  const row = {
    name,
    slug,
    category,
    price,
    compare_at_price: compare,
    stock,
    low_stock_at: lowAt,
    description: text(fd, "description", 2000),
    image_url,
    active: fd.get("active") === "on",
    featured: fd.get("featured") === "on",
  };

  const result = id
    ? await db.from("products").update(row).eq("id", id).select("id").single()
    : await db.from("products").insert(row).select("id").single();
  if (result.error) {
    if (result.error.code === "23505") return fail("Another product already uses that URL name. Change the name or URL.");
    return fail("Couldn't save the product.");
  }

  await logActivity(staff, id ? "product.update" : "product.create", "product", slug, { price, stock });
  updateTag("products");
  redirect("/admin/products?saved=1");
}

export async function adjustStock(productId: string, delta: number): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 10000) return fail("Enter a whole number.");
  const db = getServiceClient();
  const { data: stock, error } = await db.rpc("adjust_stock", { p_product_id: productId, p_delta: delta });
  if (error) return fail("Couldn't update stock.");
  const { data: p } = await db.from("products").select("slug").eq("id", productId).single();
  await logActivity(staff, "product.stock", "product", p?.slug ?? productId, { delta, stock });
  updateTag("products");
  return { ok: true, message: `Stock is now ${stock}` };
}

export async function setProductActive(productId: string, active: boolean): Promise<ActionResult> {
  const staff = await requireStaff();
  const { data, error } = await getServiceClient().from("products").update({ active }).eq("id", productId).select("slug").single();
  if (error) return fail("Couldn't update the product.");
  await logActivity(staff, active ? "product.show" : "product.hide", "product", data.slug);
  updateTag("products");
  return { ok: true, message: active ? "Now visible in the shop" : "Hidden from the shop" };
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  const staff = await requireOwner();
  const { data, error } = await getServiceClient().from("products").delete().eq("id", productId).select("slug").single();
  if (error) return fail("Couldn't delete the product.");
  await logActivity(staff, "product.delete", "product", data.slug);
  updateTag("products");
  redirect("/admin/products");
}

// ───────────────────────── Inbox ─────────────────────────

export async function setMessageHandled(id: string, handled: boolean): Promise<ActionResult> {
  const staff = await requireStaff();
  const { data, error } = await getServiceClient().from("messages").update({ handled }).eq("id", id).select("ticket").single();
  if (error) return fail("Couldn't update the message.");
  await logActivity(staff, handled ? "message.handled" : "message.reopened", "message", data.ticket);
  refresh();
  return { ok: true };
}

// ───────────────────────── Reviews ─────────────────────────

/** Hides a review (abuse, spam, personal details) or shows it again. Ratings of hidden reviews don't count. */
export async function setReviewHidden(id: string, hidden: boolean): Promise<ActionResult> {
  const staff = await requireStaff();
  const { data, error } = await getServiceClient().from("reviews").update({ hidden }).eq("id", id).select("name, rating").single();
  if (error) return fail("Couldn't update the review.");
  await logActivity(staff, hidden ? "review.hide" : "review.show", "review", `${data.name} (${data.rating}★)`);
  updateTag("reviews");
  refresh();
  return { ok: true, message: hidden ? "Hidden from the website" : "Shown on the website" };
}

// ───────────────────────── Staff (owner only) ─────────────────────────

export async function addStaff(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const owner = await requireOwner();
  const name = text(fd, "name", 120);
  const email = text(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role: Role = fd.get("role") === "owner" ? "owner" : "staff";
  if (name.length < 2) return fail("Enter the staff member's name.");
  if (!isEmail(email)) return fail("Enter a valid email.");
  if (password.length < 8) return fail("Temporary password must be at least 8 characters.");

  const db = getServiceClient();
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) {
    return fail(error?.message?.toLowerCase().includes("already") ? "Someone with that email already has an account." : "Couldn't create the account.");
  }
  const { error: pErr } = await db.from("profiles").insert({ id: data.user.id, full_name: name, role });
  if (pErr) {
    await db.auth.admin.deleteUser(data.user.id);
    return fail("Couldn't save the staff profile.");
  }
  await logActivity(owner, "staff.add", "staff", email, { role });
  refresh();
  return { ok: true, message: `${name} can now sign in with ${email}` };
}

async function ownerCount() {
  const { count } = await getServiceClient().from("profiles").select("id", { count: "exact", head: true }).eq("role", "owner");
  return count ?? 0;
}

export async function setStaffRole(userId: string, role: Role): Promise<ActionResult> {
  const owner = await requireOwner();
  if (role !== "owner" && role !== "staff") return fail("Unknown role.");
  if (role === "staff" && (await ownerCount()) <= 1) {
    const { data } = await getServiceClient().from("profiles").select("role").eq("id", userId).single();
    if (data?.role === "owner") return fail("There must always be at least one owner.");
  }
  const { data, error } = await getServiceClient().from("profiles").update({ role }).eq("id", userId).select("full_name").single();
  if (error) return fail("Couldn't change the role.");
  await logActivity(owner, "staff.role", "staff", data.full_name, { role });
  refresh();
  return { ok: true, message: "Role updated" };
}

export async function removeStaff(userId: string): Promise<ActionResult> {
  const owner = await requireOwner();
  if (userId === owner.id) return fail("You can't remove your own account.");
  const db = getServiceClient();
  const { data: profile } = await db.from("profiles").select("full_name").eq("id", userId).single();
  const { error } = await db.auth.admin.deleteUser(userId); // profile row cascades
  if (error) return fail("Couldn't remove this account.");
  await logActivity(owner, "staff.remove", "staff", profile?.full_name ?? userId);
  refresh();
  return { ok: true, message: "Access removed" };
}
