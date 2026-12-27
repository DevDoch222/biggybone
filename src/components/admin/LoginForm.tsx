"use client";

import { Loader2, LogIn } from "lucide-react";
import { useActionState } from "react";
import { signIn, type ActionResult } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(signIn, null);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Email</span>
        <input name="email" type="email" required autoComplete="username" className="input" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="input" />
      </label>
      {state && !state.ok && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />} Sign in
      </button>
    </form>
  );
}
