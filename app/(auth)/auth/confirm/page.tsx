"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthConfirmPage() {
  useEffect(() => {
    const supabase = createClient();
    let redirected = false;

    const goToDestination = async (userId: string) => {
      if (redirected) return;
      redirected = true;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .single();

      if (profile?.role === "admin" || profile?.role === "super_admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/dashboard";
      }
    };

    // detectSessionInUrl (enabled in lib/supabase/client.ts) makes the SDK
    // exchange the ?code= for a session automatically on init. Calling
    // exchangeCodeForSession ourselves here would consume that one-time
    // code a second time and fail with 401 - so we just wait for the
    // session to appear instead.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        goToDestination(session.user.id);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        goToDestination(session.user.id);
      }
    });

    const timeout = setTimeout(() => {
      if (!redirected) {
        window.location.href = "/auth/login?error=oauth";
      }
    }, 6000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FAFAF8",
      }}
    >
      <p
        style={{
          fontSize: 16,
          color: "#64748B",
          fontFamily: "sans-serif",
        }}
      >
        Signing you in...
      </p>
    </div>
  );
}
