"use client";

import { useState } from "react";
import Link from "next/link";

import { requestPasswordReset } from "@/lib/actions/auth";
import { Logo } from "@/components/shared/Logo";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
  "h-[52px] w-full rounded-[10px] border-[1.5px] bg-white px-4 text-[15px] text-heading outline-none transition-all duration-150 placeholder:text-[#CBD5E1]";

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? "border-status-rejected focus:shadow-[0_0_0_3px_rgba(239,68,68,0.08)]"
      : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.10)]"
  }`;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resendState, setResendState] = useState<"idle" | "sent">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      // The action answers the same way whether or not the account exists, so this
      // only fails on rate limits or a real send failure.
      const result = await requestPasswordReset(email.trim());
      if (result.ok) {
        setSubmitted(true);
      } else {
        setError(result.error);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    try {
      const result = await requestPasswordReset(email.trim());
      if (result.ok) {
        setResendState("sent");
        setTimeout(() => setResendState("idle"), 3000);
      } else {
        setError(result.error);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-2xl border border-border bg-white p-8 shadow-strong sm:p-10">
      <Link href="/" className="mb-8 inline-block w-fit">
        <Logo />
      </Link>

      {submitted ? (
        <div>
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-status-verified-bg text-[28px] font-bold text-status-verified">
            ✓
          </div>
          <h1 className="text-center text-2xl font-bold text-heading">Check your email</h1>
          <p className="mt-3 text-center text-[15px] leading-[1.7] text-[#64748B]">
            If an account exists for
            <br />
            <span className="font-semibold text-heading">{email.trim()}</span>
            <br />
            we sent a reset link.
          </p>
          <p className="mt-3 text-center text-sm text-[#64748B]">
            The link expires in 1 hour. If you do not see the email, check your spam folder.
          </p>

          {error && (
            <p className="mt-4 text-center text-[13px] text-status-rejected">{error}</p>
          )}

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Didn&apos;t receive it?{" "}
            <button
              type="button"
              onClick={handleResend}
              className="font-medium text-primary"
            >
              {resendState === "sent" ? "Sent!" : "Send again"}
            </button>
          </p>

          <Link
            href="/auth/login"
            className="mt-4 block text-center text-sm text-[#64748B] transition-colors hover:text-heading"
          >
            ← Back to sign in
          </Link>
        </div>
      ) : (
        <div>
          <h1
            className="text-[28px] font-bold text-heading"
            style={{ letterSpacing: "-0.02em" }}
          >
            Forgot your password?
          </h1>
          <p className="mb-8 mt-2 text-[15px] leading-[1.6] text-[#64748B]">
            Enter the email address linked to your Certiva account and we will send you a reset
            link.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Email address
            </label>
            <input
              type="email"
              placeholder="james@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClasses(!!error)}
            />
            {error && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">{error}</span>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`mt-6 h-[52px] w-full rounded-[10px] text-[15px] font-semibold text-white transition-all duration-200 ${
                loading
                  ? "animate-verify-pulse cursor-not-allowed bg-[#6B84E8]"
                  : "bg-primary shadow-[0_4px_12px_rgba(59,91,219,0.25)] hover:bg-primary-dark"
              }`}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <Link
              href="/auth/login"
              className="mt-6 block text-center text-sm text-[#64748B] transition-colors hover:text-heading"
            >
              ← Back to sign in
            </Link>
          </form>
        </div>
      )}
    </div>
  );
}
