"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { success: true } | { success: false; error: string };
type Severity = "low" | "medium" | "high";

export type LogReportInput = {
  reportType: string;
  userEmail: string;
  applicationId: string;
  credentialNumber: string;
  details: string;
  severity: Severity;
};

const REPORT_TYPE_LABELS: Record<string, string> = {
  fraudulent_id: "Fraudulent Identity Documents",
  fake_business: "Fake Business Registration",
  stolen_identity: "Stolen Identity",
  duplicate_account: "Duplicate Account",
  suspicious_application: "Suspicious Application Activity",
  credential_misuse: "Credential Misuse",
  other: "Other",
};

async function requireAdmin(): Promise<{ adminId: string }> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    throw new Error("Unauthorized");
  }

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (!adminProfile || !["admin", "super_admin"].includes(adminProfile.role)) {
    throw new Error("Unauthorized");
  }

  return { adminId: auth.user.id };
}

export async function logFraudReport(input: LogReportInput): Promise<ActionResult> {
  if (!input.reportType) {
    return { success: false, error: "Please select a report type." };
  }
  if (input.details.trim().length < 30) {
    return { success: false, error: "Please provide at least 30 characters of detail." };
  }

  try {
    const { adminId } = await requireAdmin();
    const adminSupabase = createAdminClient();

    let resolvedUserId: string | null = null;
    if (input.userEmail.trim()) {
      try {
        const { data: usersList } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });
        const match = usersList.users.find(
          (u) => u.email?.toLowerCase() === input.userEmail.trim().toLowerCase()
        );
        resolvedUserId = match?.id ?? null;
      } catch {
        resolvedUserId = null;
      }
    }

    let resolvedApplicationId: string | null = null;
    if (input.applicationId.trim()) {
      try {
        const { data: app } = await adminSupabase
          .from("applications")
          .select("id")
          .eq("id", input.applicationId.trim())
          .maybeSingle();
        resolvedApplicationId = app?.id ?? null;
      } catch {
        resolvedApplicationId = null;
      }
    }

    let resolvedCredentialId: string | null = null;
    if (input.credentialNumber.trim()) {
      try {
        const { data: cred } = await adminSupabase
          .from("credentials")
          .select("id")
          .eq("credential_number", input.credentialNumber.trim().toUpperCase())
          .maybeSingle();
        resolvedCredentialId = cred?.id ?? null;
      } catch {
        resolvedCredentialId = null;
      }
    }

    const reportTypeLabel = REPORT_TYPE_LABELS[input.reportType] ?? input.reportType;

    const { error } = await adminSupabase.from("activity_log").insert({
      user_id: resolvedUserId,
      application_id: resolvedApplicationId,
      credential_id: resolvedCredentialId,
      action: "account_flagged",
      performed_by: adminId,
      notes: `${reportTypeLabel} | Severity: ${input.severity} | ${input.details.trim()}`,
    });

    if (error) throw error;

    revalidatePath("/admin/disputes");
    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to log report. Please try again." };
  }
}
