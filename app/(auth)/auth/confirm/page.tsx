"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthConfirmPage() {
  useEffect(() => {
    const handleAuth = async () => {
      const supabase = createClient();

      // Wait briefly for Supabase to process
      // the hash fragment from implicit flow
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Try getting session - implicit flow
      // sets it automatically from hash
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();

        if (profile?.role === "admin" || profile?.role === "super_admin") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/dashboard";
        }
        return;
      }

      // No session from hash - try code exchange
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
          const {
            data: { session: newSession },
          } = await supabase.auth.getSession();

          if (newSession) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", newSession.user.id)
              .single();

            if (profile?.role === "admin" || profile?.role === "super_admin") {
              window.location.href = "/admin";
            } else {
              window.location.href = "/dashboard";
            }
            return;
          }
        }
      }

      window.location.href = "/auth/login?error=oauth";
    };

    handleAuth();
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
