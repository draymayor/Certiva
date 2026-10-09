import type { User } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";
import { sendWelcomeEmail } from "@/lib/resend/emails";

// profiles has no "welcome sent" column, so "first sign-in" is inferred:
//  - we inserted the profile row ourselves in this request, or
//  - the account's first confirmation (email_confirmed_at, which equals created_at
//    for Google) is within seconds of last_sign_in_at, i.e. this is the sign-in that
//    created or confirmed the account. Later logins never match.
const FIRST_SIGN_IN_WINDOW_MS = 15_000;

function isFirstSignIn(user: User): boolean {
  const firstEvent = user.email_confirmed_at ?? user.created_at;
  if (!firstEvent || !user.last_sign_in_at) return false;
  return (
    Math.abs(new Date(firstEvent).getTime() - new Date(user.last_sign_in_at).getTime()) <
    FIRST_SIGN_IN_WINDOW_MS
  );
}

// Makes sure a profiles row exists for the signed-in user (never overwriting an
// existing row or role) and sends the welcome email once. Never throws.
export async function ensureProfileAndWelcome(user: User): Promise<void> {
  try {
    const admin = createAdminClient();

    const metaName = (user.user_metadata?.full_name ?? user.user_metadata?.name ?? null) as
      | string
      | null;

    const { data: inserted, error: upsertError } = await admin
      .from("profiles")
      .upsert(
        { id: user.id, full_name: metaName, role: "user" },
        { onConflict: "id", ignoreDuplicates: true }
      )
      .select("id");

    if (upsertError) {
      console.error("[auth] profile upsert failed:", upsertError);
    }

    const profileCreated = !!inserted && inserted.length > 0;

    let fullName = metaName;

    if (!profileCreated) {
      // Row already existed (DB trigger or an earlier request). Only fill a blank name.
      const { data: existing } = await admin
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (existing?.full_name) {
        fullName = existing.full_name;
      } else if (metaName) {
        const { error } = await admin
          .from("profiles")
          .update({ full_name: metaName })
          .eq("id", user.id);
        if (error) console.error("[auth] profile name backfill failed:", error);
      }
    }

    if (!user.email) return;

    if (profileCreated || isFirstSignIn(user)) {
      await sendWelcomeEmail(user.email, fullName ?? user.email);
    }
  } catch (error) {
    console.error("[auth] ensureProfileAndWelcome failed:", error);
  }
}
