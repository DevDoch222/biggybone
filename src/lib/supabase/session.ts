import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NotConfiguredError, supabaseAnonKey, supabaseUrl } from "./env";

/** Cookie-bound client for the signed-in staff member (auth only). */
export async function createSessionClient() {
  if (!supabaseUrl || !supabaseAnonKey) throw new NotConfiguredError();
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are read-only there.
          // The proxy refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}
