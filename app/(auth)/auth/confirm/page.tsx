"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/shared/Logo";
import { RegisterHero } from "@/components/auth/RegisterHero";

function ConfirmContent() {
  const searchParams = useSearchParams();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Strict mode runs effects twice in dev, and a recovery token only works once.
    if (started.current) return;
    started.current = true;

    const code = searchParams.get("code");
    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type");

    // OAuth style links keep using the existing code exchange in /auth/callback.
    if (code) {
      window.location.replace(`/auth/callback?code=${encodeURIComponent(code)}`);
      return;
    }

    if (!tokenHash || type !== "recovery") {
      setFailed(true);
      return;
    }

    const supabase = createClient();
    supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" }).then(({ error }) => {
      if (error) {
        setFailed(true);
        return;
      }
      // Hard navigation so the reset page starts with the new session cookie.
      window.location.replace("/auth/reset-password");
    });
  }, [searchParams]);

  return (
    <div className="w-full max-w-[460px] rounded-2xl border border-border bg-white p-8 shadow-strong sm:p-10">
      <Link href="/" className="mb-8 inline-block w-fit">
        <Logo />
      </Link>

      {failed ? (
        <div>
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF2F2] text-[28px] font-bold text-status-rejected">
            ✗
          </div>
          <h1 className="text-center text-2xl font-bold text-heading">Link invalid or expired</h1>
          <p className="mt-3 text-center text-[15px] leading-[1.7] text-[#64748B]">
            This link has expired or has already been used. Reset links are valid for 1 hour and
            work once.
          </p>
          <Link
            href="/auth/forgot-password"
            className="mt-7 flex h-[52px] w-full items-center justify-center rounded-[10px] bg-primary text-[15px] font-semibold text-white shadow-[0_4px_12px_rgba(59,91,219,0.25)] transition-colors hover:bg-primary-dark"
          >
            Request a new link
          </Link>
          <Link
            href="/auth/login"
            className="mt-4 block text-center text-sm text-[#64748B] transition-colors hover:text-heading"
          >
            ← Back to sign in
          </Link>
        </div>
      ) : (
        <div className="py-8 text-center">
          <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-primary-light" />
          <p className="mt-4 text-sm text-[#64748B]">Verifying your link...</p>
        </div>
      )}
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <div className="min-h-screen bg-section-alt lg:bg-surface-white">
      <div className="hidden h-2 w-full bg-primary sm:block lg:hidden" />

      <div className="flex min-h-screen flex-col lg:w-[45vw] lg:flex-row">
        <div className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-12">
          <Suspense fallback={null}>
            <ConfirmContent />
          </Suspense>
        </div>
      </div>

      <RegisterHero />
    </div>
  );
}
