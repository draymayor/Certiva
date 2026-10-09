"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { resendSignupCode } from "@/lib/actions/auth";
import { Logo } from "@/components/shared/Logo";
import { AuthHelpLine } from "@/components/auth/AuthHelpLine";

type FormValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

const INITIAL_VALUES: FormValues = {
  email: "",
  password: "",
  rememberMe: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid email address";
  }
  if (!values.password) {
    errors.password = "Please enter your password";
  }

  return errors;
}

const inputBase =
  "h-12 w-full rounded-[10px] border-[1.5px] bg-white px-4 text-[15px] text-heading outline-none transition-all duration-150 placeholder:text-[#CBD5E1]";

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? "border-status-rejected focus:shadow-[0_0_0_3px_rgba(239,68,68,0.08)]"
      : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.10)]"
  }`;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/dashboard";

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const setValue = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleBlur = (key: keyof FormValues) => {
    if (!submittedOnce) return;
    const fieldErrors = validate(values);
    setErrors((prev) => ({ ...prev, [key]: fieldErrors[key] ?? "" }));
  };

  const scrollToFirstError = (errs: Record<string, string>) => {
    const firstKey = Object.keys(errs)[0];
    const el = fieldRefs.current[firstKey];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    setFormError(null);

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      scrollToFirstError(validationErrors);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    });

    if (error) {
      setLoading(false);
      if (/invalid login credentials/i.test(error.message)) {
        setFormError("Invalid email or password.");
      } else if (/email not confirmed/i.test(error.message)) {
        const email = values.email.trim();
        setLoading(true);
        try {
          // A rate limit or send failure still lands on the verify page, where the
          // person can use the resend button once the cooldown allows it.
          await resendSignupCode(email);
        } catch (resendError) {
          console.error("[auth] resend on login failed:", resendError);
        }
        window.location.href = `/auth/verify-email?email=${encodeURIComponent(email)}`;
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user!.id)
      .single();

    // Hard navigation (not router.push) to avoid a middleware
    // redirect-to-login flicker from a stale client-side router cache.
    if (profile?.role === "admin" || profile?.role === "super_admin") {
      window.location.href = "/admin";
    } else {
      window.location.href = redirectTo;
    }
  };

  const handleGoogleSignIn = async () => {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: "select_account" },
      },
    });

    if (error) {
      setFormError(`Google sign-in failed: ${error.message}`);
    }
  };

  return (
    <div className="w-full max-w-[460px]">
      <Link href="/" className="mb-5 inline-block w-fit">
        <Logo />
      </Link>

      <h1 className="text-[22px] font-bold text-heading">Welcome back</h1>
      <p className="mt-1.5 text-[15px] text-[#64748B]">Sign in to your Certiva account</p>

      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <div className="flex flex-col gap-4">
          <div ref={(el) => { fieldRefs.current.email = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Email address
            </label>
            <input
              type="email"
              value={values.email}
              onChange={(e) => setValue("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              className={fieldClasses(!!errors.email)}
            />
            {errors.email && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">
                {errors.email}
              </span>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.password = el; }}>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-[13px] font-medium text-body">Password</label>
              <Link href="/auth/forgot-password" className="text-[13px] font-medium text-primary">
                Forgot your password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={(e) => setValue("password", e.target.value)}
                onBlur={() => handleBlur("password")}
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
            {errors.password && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">
                {errors.password}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={values.rememberMe}
            onClick={() => setValue("rememberMe", !values.rememberMe)}
            className={`mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors ${
              values.rememberMe ? "border-primary bg-primary" : "border-border bg-white"
            }`}
          >
            {values.rememberMe && (
              <span className="text-[11px] font-bold leading-none text-white">✓</span>
            )}
          </button>
          <label className="text-[13px] leading-[1.5] text-body">
            Remember me on this device
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`mt-4 h-12 w-full rounded-[10px] text-[15px] font-semibold text-white transition-all duration-200 ${
            loading
              ? "cursor-not-allowed bg-[#6B84E8] opacity-80"
              : "bg-primary shadow-[0_4px_12px_rgba(59,91,219,0.25)] hover:bg-primary-dark hover:shadow-[0_6px_16px_rgba(59,91,219,0.35)]"
          }`}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        {formError && <p className="mt-3 text-[13px] text-status-rejected">{formError}</p>}

        <div className="mt-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[13px] text-[#94A3B8]">OR</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white text-[15px] font-medium text-heading transition-all duration-150 hover:border-[#CBD5E1] hover:bg-section-alt"
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Sign in with Google
        </button>

        <p className="mt-4 text-center text-sm text-[#64748B]">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="font-medium text-primary">
            Create account
          </Link>
        </p>

        <AuthHelpLine className="mt-3" />
      </form>
    </div>
  );
}
