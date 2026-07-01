import type { SupabaseClient } from "@supabase/supabase-js";

export type IRNStatus = "active" | "pending" | "none";
export type BRNStatus = "active" | "pending" | "none";
export type TMVStatus = "active" | "pending" | "none";

const DEDUPE_WINDOW_MS = 5 * 60 * 1000;

// Two checks OR'd together: any still-open submitted application (the
// long-standing duplicate guard) and a narrower recent-submission check.
// The recent check is a strict subset of the first today, but is kept
// as its own query so a rapid double-submit is always caught even if
// the broader status list above ever narrows in the future.
async function findDuplicateApplicationId(
  supabase: SupabaseClient,
  userId: string,
  type: "irn" | "brn" | "tmv",
  statuses: string[]
): Promise<string | null> {
  const { data: openApplication } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", userId)
    .eq("type", type)
    .in("status", statuses)
    .not("submitted_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (openApplication) return openApplication.id;

  const fiveMinutesAgo = new Date(Date.now() - DEDUPE_WINDOW_MS).toISOString();

  const { data: recentApplication } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", userId)
    .eq("type", type)
    .in("status", statuses)
    .not("submitted_at", "is", null)
    .gt("submitted_at", fiveMinutesAgo)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return recentApplication?.id ?? null;
}

export async function checkIRNStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<{ status: IRNStatus; applicationId?: string; credentialId?: string }> {
  const { data: credential } = await supabase
    .from("credentials")
    .select("id")
    .eq("user_id", userId)
    .eq("type", "irn")
    .eq("status", "active")
    .maybeSingle();

  if (credential) {
    return { status: "active", credentialId: credential.id };
  }

  const duplicateId = await findDuplicateApplicationId(supabase, userId, "irn", ["pending"]);

  if (duplicateId) {
    return { status: "pending", applicationId: duplicateId };
  }

  return { status: "none" };
}

export async function checkBRNStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<{ status: BRNStatus; applicationId?: string }> {
  const { data: credential } = await supabase
    .from("credentials")
    .select("id")
    .eq("user_id", userId)
    .eq("type", "brn")
    .eq("status", "active")
    .maybeSingle();

  if (credential) return { status: "active" };

  const duplicateId = await findDuplicateApplicationId(supabase, userId, "brn", [
    "pending",
    "in_review",
    "more_info_required",
  ]);

  if (duplicateId) {
    return { status: "pending", applicationId: duplicateId };
  }

  return { status: "none" };
}

export async function checkTMVStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<{ status: TMVStatus; applicationId?: string }> {
  const { data: credential } = await supabase
    .from("credentials")
    .select("id")
    .eq("user_id", userId)
    .eq("type", "tmv")
    .eq("status", "active")
    .maybeSingle();

  if (credential) return { status: "active" };

  const duplicateId = await findDuplicateApplicationId(supabase, userId, "tmv", [
    "pending",
    "in_review",
    "more_info_required",
  ]);

  if (duplicateId) {
    return { status: "pending", applicationId: duplicateId };
  }

  return { status: "none" };
}
