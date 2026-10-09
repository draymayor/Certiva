import { headers } from "next/headers";

import { createAdminClient } from "@/lib/supabase/admin";

export type AuthEmailKind = "signup_code" | "password_reset";

export const RATE_LIMIT_MESSAGE = "Too many attempts. Please wait a few minutes and try again.";

const MINUTE = 60_000;

const LIMITS: Record<
  AuthEmailKind,
  { perEmail: number; emailWindowMs: number; perIp: number; ipWindowMs: number }
> = {
  signup_code: { perEmail: 3, emailWindowMs: 10 * MINUTE, perIp: 10, ipWindowMs: 60 * MINUTE },
  password_reset: { perEmail: 3, emailWindowMs: 60 * MINUTE, perIp: 10, ipWindowMs: 60 * MINUTE },
};

// Used when no forwarded header exists (local dev). Valid for both text and inet columns.
const UNKNOWN_IP = "0.0.0.0";

export function getClientIp(): string {
  const forwarded = headers().get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || UNKNOWN_IP;
}

// Counts recent attempts and records a new one only when the caller is allowed.
// Uses the admin client because auth_email_limits has RLS enabled with no policies.
export async function checkAndRecord(
  email: string,
  ip: string,
  kind: AuthEmailKind
): Promise<{ allowed: boolean }> {
  const admin = createAdminClient();
  const limits = LIMITS[kind];
  const normalizedEmail = email.trim().toLowerCase();
  const now = Date.now();

  const emailSince = new Date(now - limits.emailWindowMs).toISOString();
  const ipSince = new Date(now - limits.ipWindowMs).toISOString();

  const [emailCount, ipCount] = await Promise.all([
    admin
      .from("auth_email_limits")
      .select("id", { count: "exact", head: true })
      .eq("kind", kind)
      .eq("email", normalizedEmail)
      .gte("created_at", emailSince),
    admin
      .from("auth_email_limits")
      .select("id", { count: "exact", head: true })
      .eq("kind", kind)
      .eq("ip", ip)
      .gte("created_at", ipSince),
  ]);

  if (emailCount.error || ipCount.error) {
    // Fail open so a limiter outage never blocks sign-up, but make it visible.
    console.error("[rate-limit] count failed:", kind, emailCount.error ?? ipCount.error);
    return { allowed: true };
  }

  if ((emailCount.count ?? 0) >= limits.perEmail || (ipCount.count ?? 0) >= limits.perIp) {
    return { allowed: false };
  }

  const { error } = await admin
    .from("auth_email_limits")
    .insert({ email: normalizedEmail, ip, kind });

  if (error) {
    console.error("[rate-limit] insert failed:", kind, error);
  }

  return { allowed: true };
}
