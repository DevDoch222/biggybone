import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "./supabase/env";
import { createSessionClient } from "./supabase/session";
import { getServiceClient, hasServiceKey } from "./supabase/service";
import type { Role } from "./types";

export type Staff = { id: string; email: string; name: string; role: Role };

/** The signed-in staff member, or null. Deduped per request. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!isSupabaseConfigured || !hasServiceKey()) return null;
  // Staff screens are per-user and time-based ("today", session expiry checks inside
  // Supabase auth), so they render at request time. Without this, prefetching can
  // resolve cookies early and then reject those clock reads ("Date.now() while prerendering").
  await io();
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await getServiceClient()
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return null; // signed in but not on the staff list

  return { id: user.id, email: user.email ?? "", name: profile.full_name || user.email || "Staff", role: profile.role };
});

export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}

export async function requireOwner(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role !== "owner") redirect("/admin?denied=1");
  return staff;
}
