"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";
import { COUNTRIES } from "@/lib/countries";
import { completeRegistration } from "@/app/(auth)/auth/register/actions";
import { Logo } from "@/components/shared/Logo";

type FormValues = {
  email: string;
  fullName: string;
  password: string;
  country: string;
  termsAccepted: boolean;
};

const INITIAL_VALUES: FormValues = {
  email: "",
  fullName: "",
  password: "",
  country: "",
  termsAccepted: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid email address";
  }
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters)";
  }
  if (!values.password || values.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }
  if (!values.country) {
    errors.country = "Please select your country";
  }
  if (!values.termsAccepted) {
    errors.termsAccepted = "You must agree to the terms to continue";
  }

  return errors;
}

const inputBase =
  "h-[52px] w-full rounded-[10px] border-[1.5px] bg-white px-4 text-[15px] text-heading outline-none transition-all duration-150 placeholder:text-[#CBD5E1]";

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? "border-status-rejected focus:shadow-[0_0_0_3px_rgba(239,68,68,0.08)]"
      : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.10)]"
  }`;
}

export function RegisterForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<React.ReactNode>(null);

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

    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: { data: { full_name: values.fullName.trim() } },
    });

    if (error) {
      setLoading(false);
      if (/already registered|already in use|already exists/i.test(error.message)) {
        setFormError(
          <>
            Email already in use.{" "}
            <Link href="/auth/login" className="font-semibold underline">
              Sign in instead.
            </Link>
          </>
        );
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      return;
    }

    if (data.user) {
      await completeRegistration({
        userId: data.user.id,
        email: values.email.trim(),
        fullName: values.fullName.trim(),
        country: values.country,
      });
    }

    // Hard navigation (not router.push) so the browser sends a fresh
    // request with the new auth cookie already attached — avoids a
    // middleware redirect-to-login flicker from a stale client-side
    // router cache right after sign-up.
    window.location.href = "/dashboard";
  };

  const handleGoogleSignIn = async () => {
    const supabase = createClient();

    console.log("Starting Google OAuth...");
    console.log("Origin:", window.location.origin);
    console.log("Redirect to:", `${window.location.origin}/auth/callback`);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    console.log("OAuth response data:", data);
    console.log("OAuth response error:", error);

    if (error) {
      console.error("OAuth error details:", {
        message: error.message,
        status: error.status,
        name: error.name,
      });
      setFormError(`Google sign-in failed: ${error.message}`);
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-2xl border border-border bg-white p-8 shadow-strong sm:p-10">
      <Link href="/" className="mb-8 inline-block w-fit">
        <Logo />
      </Link>

      <h1 className="text-[22px] font-bold text-heading">Create your account</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <div className="flex flex-col gap-5">
          <div ref={(el) => { fieldRefs.current.email = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Email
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

          <div ref={(el) => { fieldRefs.current.fullName = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Full name
            </label>
            <input
              type="text"
              value={values.fullName}
              onChange={(e) => setValue("fullName", e.target.value)}
              onBlur={() => handleBlur("fullName")}
              className={fieldClasses(!!errors.fullName)}
            />
            {errors.fullName && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">
                {errors.fullName}
              </span>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.password = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Password
            </label>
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

          <div ref={(el) => { fieldRefs.current.country = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Country
            </label>
            <div className="relative">
              <select
                value={values.country}
                onChange={(e) => setValue("country", e.target.value)}
                onBlur={() => handleBlur("country")}
                className={`${fieldClasses(!!errors.country)} appearance-none pr-10`}
              >
                <option value="" disabled>
                  Select your country
                </option>
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
                ∨
              </span>
            </div>
            {errors.country && (
              <span className="mt-1.5 block text-[13px] text-status-rejected">
                {errors.country}
              </span>
            )}
          </div>
        </div>

        <div ref={(el) => { fieldRefs.current.termsAccepted = el; }} className="mt-5 flex items-start gap-2.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={values.termsAccepted}
            onClick={() => setValue("termsAccepted", !values.termsAccepted)}
            className={`mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors ${
              values.termsAccepted ? "border-primary bg-primary" : "border-border bg-white"
            }`}
          >
            {values.termsAccepted && (
              <span className="text-[11px] font-bold leading-none text-white">✓</span>
            )}
          </button>
          <label className="text-[13px] leading-[1.5] text-body">
            I agree to Certiva&apos;s{" "}
            <Link href="/terms" className="text-primary underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-primary underline">
              Privacy Policy
            </Link>
          </label>
        </div>
        {errors.termsAccepted && (
          <span className="mb-1 mt-1.5 block text-[13px] text-status-rejected">
            {errors.termsAccepted}
          </span>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`mt-5 h-[52px] w-full rounded-[10px] text-[15px] font-semibold text-white transition-colors duration-150 ${
            loading
              ? "cursor-not-allowed bg-[#6B84E8] opacity-80"
              : "bg-primary shadow-[0_4px_12px_rgba(59,91,219,0.25)] hover:bg-primary-dark hover:shadow-[0_6px_16px_rgba(59,91,219,0.35)]"
          }`}
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

        {formError && <p className="mt-3 text-[13px] text-status-rejected">{formError}</p>}

        <div className="mt-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[13px] text-[#94A3B8]">OR</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="mt-5 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white text-[15px] font-medium text-heading transition-all duration-150 hover:border-[#CBD5E1] hover:bg-section-alt"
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
          Sign up with Google
        </button>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-medium text-primary">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
