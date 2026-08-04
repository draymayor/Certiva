import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { sendWelcomeEmail } from "@/lib/resend/emails";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const isNewUser =
        !!data.user.created_at &&
        !!data.user.last_sign_in_at &&
        Math.abs(
          new Date(data.user.created_at).getTime() -
            new Date(data.user.last_sign_in_at).getTime()
        ) < 5000;

      const oauthFullName =
        data.user.user_metadata?.full_name ?? data.user.user_metadata?.name ?? null;

      if (isNewUser) {
        try {
          await sendWelcomeEmail(data.user.email!, oauthFullName ?? data.user.email ?? "there");
        } catch {
          // Email delivery is best-effort and should never block sign-in.
        }
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", data.user.id)
        .single();

      // The handle_new_user trigger only sets `id` on the profiles row — it
      // has no access to OAuth provider metadata. Email/password sign-up
      // fills full_name explicitly via completeRegistration(); OAuth sign-in
      // never did, so it backfills it here on first login instead.
      if (profile && !profile.full_name && oauthFullName) {
        await supabase.from("profiles").update({ full_name: oauthFullName }).eq("id", data.user.id);
      }

      if (profile?.role === "admin" || profile?.role === "super_admin") {
        return NextResponse.redirect(new URL("/admin", origin));
      }

      return NextResponse.redirect(new URL("/dashboard", origin));
    }
  }

  return NextResponse.redirect(new URL("/auth/login?error=oauth", origin));
}
