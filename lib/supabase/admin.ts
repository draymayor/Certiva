import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Server-only client using the service role key. Bypasses RLS entirely —
// every call site MUST verify auth.uid() against the target row itself
// before reading or writing, since RLS no longer guards the request.
export function createAdminClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  }

  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

// Used to notify admins of events they need to act on (e.g. a self-reported
// PayPal payment claim) without needing a dedicated notifications table.
export async function getAdminEmails(): Promise<string[]> {
  const admin = createAdminClient();

  const { data: admins } = await admin
    .from("profiles")
    .select("id")
    .in("role", ["admin", "super_admin"]);

  if (!admins || admins.length === 0) return [];

  const emails = await Promise.all(
    admins.map(async (a) => {
      const { data } = await admin.auth.admin.getUserById(a.id);
      return data.user?.email ?? null;
    })
  );

  return emails.filter((e): e is string => !!e);
}
