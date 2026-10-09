"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendPasswordResetEmail, sendVerificationCodeEmail } from "@/lib/resend/emails";
import { checkAndRecord, getClientIp, RATE_LIMIT_MESSAGE } from "@/lib/utils/rate-limit";
import { ensureProfileAndWelcome } from "@/lib/utils/welcome";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://certiva.space";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SEND_FAILED_MESSAGE =
  "We could not send the email right now. Please try again in a moment.";

export type AuthActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string; code?: "email_in_use" | "rate_limited" | "send_failed" };

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isAlreadyRegistered(error: { message?: string; code?: string }) {
  return (
    error.code === "email_exists" ||
    error.code === "user_already_exists" ||
    /already (been )?registered|already exists|already in use/i.test(error.message ?? "")
  );
}

export async function startSignup(input: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  country?: string;
}): Promise<AuthActionResult> {
  const email = normalizeEmail(input.email);
  const fullName = input.fullName.trim();

  if (!EMAIL_REGEX.test(email) || fullName.length < 2 || input.password.length < 8) {
    return { ok: false, error: "Please check your details and try again." };
  }

  const limit = await checkAndRecord(email, getClientIp(), "signup_code");
  if (!limit.allowed) {
    return { ok: false, error: RATE_LIMIT_MESSAGE, code: "rate_limited" };
  }

  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.generateLink({
    type: "signup",
    email,
    password: input.password,
    options: { data: { full_name: fullName } },
  });

  if (error || !data?.user) {
    if (error && isAlreadyRegistered(error)) {
      return { ok: false, error: "Email already in use. Sign in instead.", code: "email_in_use" };
    }
    console.error("[auth] startSignup generateLink failed:", error?.message);
    return { ok: false, error: "Something went wrong. Please try again." };
  }

  // The DB trigger already created the profiles row, so this is an update, never an insert.
  const profileUpdate: Record<string, string> = { full_name: fullName };
  if (input.country) profileUpdate.country = input.country;
  if (input.phone?.trim()) profileUpdate.phone = input.phone.trim();

  const { error: profileError } = await admin
    .from("profiles")
    .update(profileUpdate)
    .eq("id", data.user.id);

  if (profileError) {
    console.error("[auth] startSignup profile update failed:", profileError.message);
  }

  const code = data.properties?.email_otp;
  if (!code) {
    console.error("[auth] startSignup: no email_otp returned");
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, error: "Something went wrong. Please try again." };
  }

  const sent = await sendVerificationCodeEmail(email, code);
  if (!sent.ok) {
    // Remove the unconfirmed account so the person can simply retry the form.
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, error: SEND_FAILED_MESSAGE, code: "send_failed" };
  }

  return { ok: true };
}

const RESEND_GENERIC_MESSAGE = "If an account is waiting for verification, we sent a new code.";

export async function resendSignupCode(rawEmail: string): Promise<AuthActionResult> {
  const email = normalizeEmail(rawEmail);

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const limit = await checkAndRecord(email, getClientIp(), "signup_code");
  if (!limit.allowed) {
    return { ok: false, error: RATE_LIMIT_MESSAGE, code: "rate_limited" };
  }

  const admin = createAdminClient();

  // generateLink cannot issue another "signup" link for an existing user, so a
  // magiclink code is used instead. It verifies with type "magiclink" or "email".
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });

  if (error || !data?.user) {
    return { ok: true, message: RESEND_GENERIC_MESSAGE };
  }

  const user = data.user;

  // magiclink creates a user when none exists. Real pending signups always carry
  // full_name from startSignup, so a nameless, just-created user is a stray: remove it.
  const isStray =
    !user.email_confirmed_at &&
    !user.user_metadata?.full_name &&
    Date.now() - new Date(user.created_at).getTime() < 15_000;

  if (isStray) {
    await admin.auth.admin.deleteUser(user.id);
    return { ok: true, message: RESEND_GENERIC_MESSAGE };
  }

  // Already verified accounts have nothing to confirm; do not send them a code.
  if (user.email_confirmed_at) {
    return { ok: true, message: RESEND_GENERIC_MESSAGE };
  }

  const code = data.properties?.email_otp;
  if (!code) {
    console.error("[auth] resendSignupCode: no email_otp returned");
    return { ok: false, error: SEND_FAILED_MESSAGE, code: "send_failed" };
  }

  const sent = await sendVerificationCodeEmail(email, code);
  if (!sent.ok) {
    return { ok: false, error: SEND_FAILED_MESSAGE, code: "send_failed" };
  }

  return { ok: true, message: RESEND_GENERIC_MESSAGE };
}

const RESET_GENERIC_MESSAGE = "If an account exists, we sent a reset link";

export async function requestPasswordReset(rawEmail: string): Promise<AuthActionResult> {
  const email = normalizeEmail(rawEmail);

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const limit = await checkAndRecord(email, getClientIp(), "password_reset");
  if (!limit.allowed) {
    return { ok: false, error: RATE_LIMIT_MESSAGE, code: "rate_limited" };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email });

  const hashedToken = data?.properties?.hashed_token;
  if (error || !hashedToken) {
    // Unknown email: answer exactly like success so accounts cannot be enumerated.
    return { ok: true, message: RESET_GENERIC_MESSAGE };
  }

  const resetUrl = `${APP_URL}/auth/confirm?token_hash=${encodeURIComponent(
    hashedToken
  )}&type=recovery`;

  const sent = await sendPasswordResetEmail(email, resetUrl);
  if (!sent.ok) {
    return { ok: false, error: SEND_FAILED_MESSAGE, code: "send_failed" };
  }

  return { ok: true, message: RESET_GENERIC_MESSAGE };
}

// Called by the client right after supabase.auth.verifyOtp succeeds.
export async function sendWelcomeIfNeeded(): Promise<void> {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await ensureProfileAndWelcome(data.user);
}
