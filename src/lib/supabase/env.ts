export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False until .env.local has the Supabase URL + anon key. Pages degrade gracefully. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export class NotConfiguredError extends Error {
  constructor() {
    super("Supabase is not configured. Add the keys from .env.example to .env.local.");
  }
}
