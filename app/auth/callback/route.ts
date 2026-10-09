import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { ensureProfileAndWelcome } from "@/lib/utils/welcome";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Creates the profiles row if the DB trigger has not, backfills a blank name
      // from Google metadata, and sends the welcome email on first sign-in only.
      // Never throws, so a failed email cannot block login.
      await ensureProfileAndWelcome(data.user);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile?.role === "admin" || profile?.role === "super_admin") {
        return NextResponse.redirect(new URL("/admin", origin));
      }

      return NextResponse.redirect(new URL("/dashboard", origin));
    }
  }

  return NextResponse.redirect(new URL("/auth/login?error=oauth", origin));
}
