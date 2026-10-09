"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";
import { resendSignupCode, sendWelcomeIfNeeded } from "@/lib/actions/auth";
import { Logo } from "@/components/shared/Logo";
import { AuthHelpLine } from "@/components/auth/AuthHelpLine";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

const INVALID_CODE_MESSAGE = "That code is incorrect or has expired.";

export function OtpVerifyCard({
  email,
  redirectTo = "/dashboard",
  onBack,
}: {
  email: string;
  redirectTo?: string;
  onBack?: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const verify = async (code: string) => {
    setVerifying(true);
    setError(null);
    setNotice(null);

    const supabase = createClient();

    // The code can come from a "signup" link or from a "magiclink" (resend), which
    // Supabase may also label "email". Try each type before giving up.
    let verified = false;
    for (const type of ["signup", "magiclink", "email"] as const) {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type });
      if (!verifyError) {
        verified = true;
        break;
      }
    }

    if (!verified) {
      setVerifying(false);
      setError(INVALID_CODE_MESSAGE);
      setDigits(Array(CODE_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      return;
    }

    try {
      await sendWelcomeIfNeeded();
    } catch (welcomeError) {
      console.error("[auth] welcome step failed:", welcomeError);
    }

    // Hard navigation so the next request carries the fresh auth cookie.
    window.location.href = redirectTo;
  };

  const updateDigits = (next: string[]) => {
    setDigits(next);
    if (next.every((d) => d !== "") && !verifying) {
      void verify(next.join(""));
    }
  };

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Typing or pasting several digits fills the following boxes.
    const next = [...digits];
    cleaned
      .slice(0, CODE_LENGTH - index)
      .split("")
      .forEach((char, i) => {
        next[index + i] = char;
      });

    const focusIndex = Math.min(index + cleaned.length, CODE_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
    updateDigits(next);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    setNotice(null);

    const result = await resendSignupCode(email);
    setResending(false);

    if (result.ok) {
      setNotice("A new code is on its way. Check your inbox and spam folder.");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setDigits(Array(CODE_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="w-full max-w-[460px]">
      <Link href="/" className="mb-8 inline-block w-fit">
        <Logo />
      </Link>

      <h1 className="text-[22px] font-bold text-heading">Check your email</h1>
      <p className="mt-2 text-[15px] leading-[1.7] text-[#64748B]">
        We sent a 6 digit code to{" "}
        <span className="font-semibold text-heading">{email}</span>. Enter it below to verify your
        account.
      </p>

      <div className="mt-7 flex justify-between gap-2 sm:gap-3">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={CODE_LENGTH}
            aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
            value={digit}
            disabled={verifying}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onFocus={(e) => e.target.select()}
            className={`h-14 w-full min-w-0 rounded-[10px] border-[1.5px] bg-white text-center text-[22px] font-semibold text-heading outline-none transition-all duration-150 disabled:opacity-60 ${
              error
                ? "border-status-rejected focus:shadow-[0_0_0_3px_rgba(239,68,68,0.08)]"
                : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.10)]"
            }`}
          />
        ))}
      </div>

      <div role="status" aria-live="polite" className="mt-3 min-h-[20px] text-[13px]">
        {verifying && <span className="text-[#64748B]">Verifying...</span>}
        {!verifying && error && <span className="text-status-rejected">{error}</span>}
        {!verifying && !error && notice && <span className="text-status-verified">{notice}</span>}
      </div>

      <p className="mt-5 text-center text-sm text-[#64748B]">
        Did not get the code?{" "}
        {cooldown > 0 ? (
          <span className="font-medium text-[#94A3B8]">Resend in {cooldown}s</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="font-medium text-primary disabled:opacity-60"
          >
            {resending ? "Sending..." : "Resend code"}
          </button>
        )}
      </p>

      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 block w-full text-center text-sm text-[#64748B] transition-colors hover:text-heading"
        >
          Use a different email
        </button>
      ) : (
        <Link
          href="/auth/login"
          className="mt-4 block text-center text-sm text-[#64748B] transition-colors hover:text-heading"
        >
          Back to sign in
        </Link>
      )}

      <AuthHelpLine />
    </div>
  );
}
