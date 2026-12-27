import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NotConfiguredError, supabaseUrl } from "./env";

let client: SupabaseClient | null = null;

/**
 * Service-role client: bypasses Row Level Security.
 * Only call it from server code that has already validated input
 * (public APIs) or checked the staff member's role (admin).
 */
export function getServiceClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) throw new NotConfiguredError();
  client ??= createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export const hasServiceKey = () => Boolean(supabaseUrl && process.env.SUPABASE_SERVICE_ROLE_KEY);
