"use client";

import { Loader2, UserPlus } from "lucide-react";
import { useActionState, useRef, useState, useTransition } from "react";
import { addStaff, removeStaff, setStaffRole, type ActionResult } from "@/app/admin/actions";
import type { Role } from "@/lib/types";
import { InlineFlash, type Flash } from "./Toast";

export function AddStaffForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(async (prev, fd) => {
    const r = await addStaff(prev, fd);
    if (r.ok) ref.current?.reset();
    return r;
  }, null);

  return (
    <form ref={ref} action={action} className="space-y-4 rounded-2xl border border-black/5 bg-white p-5">
      <h2 className="flex items-center gap-2 font-semibold"><UserPlus className="size-4" /> Add a staff member</h2>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Full name</span>
        <input name="name" required className="input" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Email</span>
        <input name="email" type="email" required className="input" autoComplete="off" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Temporary password</span>
        <input name="password" type="text" required minLength={8} className="input" autoComplete="new-password" placeholder="At least 8 characters" />
        <span className="mt-1 block text-xs text-muted">Share it with them privately. They can sign in straight away.</span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Role</span>
        <select name="role" defaultValue="staff" className="input">
          <option value="staff">Staff: bookings, orders, inventory, messages</option>
          <option value="owner">Owner: everything, plus revenue, staff & activity log</option>
        </select>
      </label>
      {state && <p role="status" className={`rounded-xl p-3 text-sm ${state.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{state.ok ? state.message : state.error}</p>}
      <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Create account
      </button>
    </form>
  );
}

export function StaffRowActions({ id, role, isSelf }: { id: string; role: Role; isSelf: boolean }) {
  const [pending, start] = useTransition();
  const [flash, setFlash] = useState<Flash>(null);
  const handle = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const r = await fn();
      setFlash(r.ok ? { ok: true, text: r.message ?? "Done" } : { ok: false, text: r.error });
    });

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        {pending && <Loader2 className="size-4 animate-spin text-muted" />}
        <select
          aria-label="Role"
          defaultValue={role}
          disabled={pending || isSelf}
          onChange={(e) => handle(() => setStaffRole(id, e.target.value as Role))}
          className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-60"
        >
          <option value="staff">Staff</option>
          <option value="owner">Owner</option>
        </select>
        {!isSelf && (
          <button
            disabled={pending}
            onClick={() => confirm("Remove this person's admin access? Their account will be deleted.") && handle(() => removeStaff(id))}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Remove
          </button>
        )}
      </div>
      <InlineFlash flash={flash} />
    </div>
  );
}
