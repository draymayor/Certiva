"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/shared/Logo";

type PageState = "loading" | "form" | "expired";

const inputBase =
  "h-[52px] w-full rounded-[10px] border-[1.5px] bg-white px-4 text-[15px] text-heading outline-none transition-all duration-150 placeholder:text-[#CBD5E1]";

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? "border-status-rejected focus:shadow-[0_0_0_3px_rgba(239,68,68,0.08)]"
      : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.10)]"
  }`;
}

function getPasswordStrength(password: string) {
  if (password.length < 8) {
    return { width: "25%", color: "#EF4444", label: "Weak" };
  }
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  if (hasLetter && hasNumber && hasSymbol) {
    return { width: "100%", color: "#10B981", label: "Strong" };
  }
  if (hasLetter && hasNumber) {
    return { width: "75%", color: "#3B5BDB", label: "Good" };
  }
  return { width: "50%", color: "#F59E0B", label: "Fair" };
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [success, setSuccess] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const expiredTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const supabase = createClient();

    expiredTimeout.current = setTimeout(() => {
      setPageState((current) => (current === "loading" ? "expired" : current));
    }, 4000);

    // /auth/confirm verifies the recovery token on the previous page, so the session
    // may already exist by the time this page mounts and no event will fire.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        if (expiredTimeout.current) clearTimeout(expiredTimeout.current);
        setPageState("form");
      }
    });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        if (expiredTimeout.current) clearTimeout(expiredTimeout.current);
        setPageState("form");
      } else if (event === "SIGNED_IN" && session) {
        if (expiredTimeout.current) clearTimeout(expiredTimeout.current);
        setPageState("form");
      }
    });

    return () => {
      data.subscription.unsubscribe();
      if (expiredTimeout.current) clearTimeout(expiredTimeout.current);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nextErrors: { password?: string; confirmPassword?: string } = {};
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setFormError("Something went wrong. Please try again.");
      return;
    }

    setSuccess(true);
    await supabase.auth.signOut();
  };

  const strength = getPasswordStrength(password);
  const disabled =
    loading || password.length < 8 || confirmPassword !== password || !confirmPassword;

  return (
    <div className="w-full max-w-[460px] rounded-2xl border border-border bg-white p-8 shadow-strong sm:p-10">
      <Link href="/" className="mb-8 inline-block w-fit">
        <Logo />
      </Link>

      {pageState === "loading" && (
        <div className="py-8 text-center">
          <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-primary-light" />
          <p className="mt-4 text-sm text-[#64748B]">Verifying your reset link...</p>
        </div>
      )}

      {pageState === "expired" && (
        <div>
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF2F2] text-[28px] font-bold text-status-rejected">
            ✗
          </div>
          <h1 className="text-center text-2xl font-bold text-heading">Reset link expired</h1>
          <p className="mt-3 text-center text-[15px] leading-[1.7] text-[#64748B]">
            This password reset link has expired or has already been used. Reset links are
            valid for 1 hour.
          </p>

          <button
            type="button"
            onClick={() => router.push("/auth/forgot-password")}
            className="mt-7 h-[52px] w-full rounded-[10px] bg-primary text-[15px] font-semibold text-white shadow-[0_4px_12px_rgba(59,91,219,0.25)] transition-colors hover:bg-primary-dark"
          >
            Request a new reset link
          </button>

          <Link
            href="/auth/login"
            className="mt-4 block text-center text-sm text-[#64748B] transition-colors hover:text-heading"
          >
            ← Back to sign in
          </Link>
        </div>
      )}

      {pageState === "form" && !success && (
        <div>
          <h1
            className="text-[28px] font-bold text-heading"
            style={{ letterSpacing: "-0.02em" }}
          >
            Reset your password
          </h1>
          <p className="mb-8 mt-2 text-[15px] leading-[1.6] text-[#64748B]">
            Enter a new password for your Certiva account.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              New password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${fieldClasses(!!errors.password)} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-medium text-primary"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {password.length > 0 && (
              <div className="mt-2">
                <div className="h-1 w-full rounded-badge bg-[#F1F5F9]">
                  <div
                    className="h-1 rounded-badge transition-[width] duration-300 ease-in-out"
                    style={{ width: strength.width, background: strength.color }}
                  />
                </div>
                <span className="mt-1 text-xs font-medium" style={{ color: strength.color }}>
                  {strength.label}
                </span>
              </div>
            )}
            {errors.password && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">
                {errors.password}
              </span>
            )}

            <label className="mb-1.5 mt-5 block text-[13px] font-medium text-body">
              Confirm new password
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`${fieldClasses(!!errors.confirmPassword)} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-medium text-primary"
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">
                {errors.confirmPassword}
              </span>
            )}

            <button
              type="submit"
              disabled={disabled}
              className={`mt-7 h-[52px] w-full rounded-[10px] text-[15px] font-semibold text-white transition-all duration-200 ${
                loading
                  ? "animate-verify-pulse cursor-not-allowed bg-[#6B84E8]"
                  : disabled
                    ? "cursor-not-allowed bg-[#94A3B8] shadow-none"
                    : "bg-primary shadow-[0_4px_12px_rgba(59,91,219,0.25)] hover:bg-primary-dark"
              }`}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            {formError && (
              <p className="mt-3 text-[13px] text-status-rejected">{formError}</p>
            )}
          </form>
        </div>
      )}

      {success && (
        <div>
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-status-verified-bg text-[28px] font-bold text-status-verified">
            ✓
          </div>
          <h1 className="text-center text-2xl font-bold text-heading">
            Password reset successfully
          </h1>
          <p className="mt-3 text-center text-[15px] leading-[1.7] text-[#64748B]">
            Your password has been updated. You can now sign in with your new password.
          </p>

          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="mt-7 h-[52px] w-full rounded-[10px] bg-primary text-[15px] font-semibold text-white shadow-[0_4px_12px_rgba(59,91,219,0.25)] transition-colors hover:bg-primary-dark"
          >
            Sign in to Certiva
          </button>
        </div>
      )}
    </div>
  );
}
