// Creates (or promotes) the first owner account.
// Usage: npm run create-owner -- you@example.com "StrongPassword123" "Your Name"
import { createClient } from "@supabase/supabase-js";

const [email, password, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(" ") || "Owner";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-owner -- you@example.com "StrongPassword123" "Your Name"  (password: 8+ chars)');
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let userId;
const created = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
if (created.error) {
  // Already exists? Find them and promote instead.
  const { data } = await db.auth.admin.listUsers({ perPage: 1000 });
  const existing = data?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!existing) {
    console.error("Could not create user:", created.error.message);
    process.exit(1);
  }
  userId = existing.id;
  await db.auth.admin.updateUserById(userId, { password });
  console.log("User already existed. Password updated.");
} else {
  userId = created.data.user.id;
}

const { error } = await db.from("profiles").upsert({ id: userId, full_name: name, role: "owner" });
if (error) {
  console.error("Could not save owner profile:", error.message, "\nDid you run supabase/migrations/0001_init.sql?");
  process.exit(1);
}
console.log(`✅ ${name} <${email}> is an owner. Sign in at /admin/login`);
