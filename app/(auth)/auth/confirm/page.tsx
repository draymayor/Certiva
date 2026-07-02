"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthConfirmPage() {
  useEffect(() => {
    const handleAuth = async () => {
      const supabase = createClient();

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session) {
        window.location.href = "/auth/login?error=oauth";
        return;
      }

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
      <div
        style={{
          textAlign: "center",
          fontFamily: "sans-serif",
        }}
      >
        <p
          style={{
            fontSize: 16,
            color: "#64748B",
            marginTop: 16,
          }}
        >
          Signing you in...
        </p>
      </div>
    </div>
  );
}
