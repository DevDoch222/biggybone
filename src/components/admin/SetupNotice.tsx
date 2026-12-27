import { Database } from "lucide-react";

/** Shown in admin until Supabase keys are in .env.local. */
export function SetupNotice() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
      <p className="flex items-center gap-2 font-semibold"><Database className="size-4" /> Connect the database first</p>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5">
        <li>Create a free project at supabase.com.</li>
        <li>Run <code>supabase/migrations/0001_init.sql</code>, then <code>supabase/seed.sql</code>, in the SQL Editor.</li>
        <li>Copy <code>.env.example</code> to <code>.env.local</code> and paste your project URL and keys.</li>
        <li>Run <code>npm run create-owner</code> to make your owner login, then restart the dev server.</li>
      </ol>
      <p className="mt-3">Full steps are in the README under “Admin & database setup”.</p>
    </div>
  );
}
