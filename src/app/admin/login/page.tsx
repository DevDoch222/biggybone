import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getStaff } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { hasServiceKey } from "@/lib/supabase/service";
import { LoginForm } from "@/components/admin/LoginForm";
import { SetupNotice } from "@/components/admin/SetupNotice";

export const metadata: Metadata = { title: "Sign in" };

async function AlreadySignedIn() {
  if (await getStaff()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  const ready = isSupabaseConfigured && hasServiceKey();
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/logo.jpeg" alt="BiggyBone PetHub" width={64} height={64} className="size-16 rounded-2xl object-cover" />
          <h1 className="mt-4 text-2xl font-semibold">BiggyBone Admin</h1>
          <p className="mt-1 text-sm text-muted">Staff sign in</p>
        </div>
        {ready ? (
          <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
            <Suspense fallback={null}>
              <AlreadySignedIn />
            </Suspense>
            <LoginForm />
          </div>
        ) : (
          <SetupNotice />
        )}
      </div>
    </main>
  );
}
