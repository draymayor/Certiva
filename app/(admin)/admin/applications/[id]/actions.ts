"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateCredentialNumber } from "@/lib/utils/credentials";
import {
  sendMoreInfoEmail,
  sendRejectedEmail,
  sendApprovedEmail,
} from "@/lib/resend/emails";

type ActionResult = { success: true } | { success: false; error: string };

async function requireAdmin(): Promise<{ adminId: string; adminName: string; role: string }> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    throw new Error("Unauthorized");
  }

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", auth.user.id)
    .single();

  if (!adminProfile || !["admin", "super_admin"].includes(adminProfile.role)) {
    throw new Error("Unauthorized");
  }

  return { adminId: auth.user.id, adminName: adminProfile.full_name ?? "Certiva Admin", role: adminProfile.role };
}

function revalidateApplication(applicationId: string) {
  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${applicationId}`);
}

// Payment confirmation is normally driven by the applicant's PayPal self-report
// plus this action — see lib/payment.ts and the claim-payment API route. This
// manual override exists for edge cases (cash payments, discounts, a claim
// that never came through) and is restricted to super_admin, per
// product-rules.md's admin capability split.
export async function markApplicationPaid(applicationId: string): Promise<ActionResult> {
  try {
    const { adminId, role } = await requireAdmin();
    if (role !== "super_admin") {
      return { success: false, error: "Only super admins can manually mark payments as paid." };
    }

    const adminSupabase = createAdminClient();

    const { data: application } = await adminSupabase
      .from("applications")
      .select("payment_amount")
      .eq("id", applicationId)
      .single();

    const { error } = await adminSupabase
      .from("applications")
      .update({ payment_status: "paid" })
      .eq("id", applicationId);

    if (error) throw error;

    const amount = application?.payment_amount ?? 0;
    await adminSupabase.from("activity_log").insert({
      application_id: applicationId,
      action: "payment_confirmed",
      performed_by: adminId,
      notes: `Payment of $${Number(amount).toFixed(2)} confirmed via Manual Override`,
    });

    revalidateApplication(applicationId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to mark application as paid. Please try again." };
  }
}

export async function startApplicationReview(applicationId: string): Promise<ActionResult> {
  try {
    const { adminId } = await requireAdmin();
    const adminSupabase = createAdminClient();

    const { error } = await adminSupabase
      .from("applications")
      .update({ status: "in_review", reviewed_by: adminId, reviewed_at: new Date().toISOString() })
      .eq("id", applicationId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      application_id: applicationId,
      action: "status_changed",
      performed_by: adminId,
      notes: "Application moved to in review",
    });

    revalidateApplication(applicationId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to start review. Please try again." };
  }
}

export async function requestMoreInfo(
  applicationId: string,
  message: string
): Promise<ActionResult> {
  if (message.trim().length < 20) {
    return { success: false, error: "Please provide at least 20 characters." };
  }

  try {
    const { adminId } = await requireAdmin();
    const adminSupabase = createAdminClient();

    const { data: application, error: fetchError } = await adminSupabase
      .from("applications")
      .select("type, user_id")
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) throw fetchError ?? new Error("Application not found");

    const { error } = await adminSupabase
      .from("applications")
      .update({
        status: "more_info_required",
        more_info_message: message,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", applicationId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      application_id: applicationId,
      action: "more_info_requested",
      performed_by: adminId,
      notes: message,
    });

    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("full_name")
      .eq("id", application.user_id)
      .single();
    const { data: userData } = await adminSupabase.auth.admin.getUserById(application.user_id);

    if (userData.user?.email) {
      try {
        await sendMoreInfoEmail(
          userData.user.email,
          profile?.full_name ?? "there",
          application.type,
          applicationId,
          message
        );
      } catch {
        // Email delivery is best-effort and should never block the status update.
      }
    }

    revalidateApplication(applicationId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to request more information. Please try again." };
  }
}

export async function rejectApplication(
  applicationId: string,
  reason: string
): Promise<ActionResult> {
  if (reason.trim().length < 20) {
    return { success: false, error: "Please provide at least 20 characters." };
  }

  try {
    const { adminId } = await requireAdmin();
    const adminSupabase = createAdminClient();

    const { data: application, error: fetchError } = await adminSupabase
      .from("applications")
      .select("type, user_id")
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) throw fetchError ?? new Error("Application not found");

    const { error } = await adminSupabase
      .from("applications")
      .update({
        status: "rejected",
        rejection_reason: reason,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", applicationId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      application_id: applicationId,
      action: "application_rejected",
      performed_by: adminId,
      notes: reason,
    });

    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("full_name")
      .eq("id", application.user_id)
      .single();
    const { data: userData } = await adminSupabase.auth.admin.getUserById(application.user_id);

    if (userData.user?.email) {
      try {
        await sendRejectedEmail(
          userData.user.email,
          profile?.full_name ?? "there",
          application.type,
          applicationId,
          reason
        );
      } catch {
        // Email delivery is best-effort and should never block the status update.
      }
    }

    revalidateApplication(applicationId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to reject application. Please try again." };
  }
}

export async function approveApplication(applicationId: string): Promise<ActionResult> {
  try {
    const { adminId, adminName } = await requireAdmin();
    const adminSupabase = createAdminClient();

    const { data: application, error: fetchError } = await adminSupabase
      .from("applications")
      .select("type, user_id")
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) throw fetchError ?? new Error("Application not found");

    const [{ data: existingCredentials }, { data: irnData }, { data: brnData }] =
      await Promise.all([
        adminSupabase.from("credentials").select("type, status").eq("user_id", application.user_id),
        adminSupabase
          .from("irn_applications")
          .select("id")
          .eq("application_id", applicationId)
          .maybeSingle(),
        adminSupabase
          .from("brn_applications")
          .select("id")
          .eq("application_id", applicationId)
          .maybeSingle(),
      ]);

    const hasActiveIrn = (existingCredentials ?? []).some(
      (c) => c.type === "irn" && c.status === "active"
    );
    const hasActiveBrn = (existingCredentials ?? []).some(
      (c) => c.type === "brn" && c.status === "active"
    );

    const toIssue: Array<"irn" | "brn" | "tmv"> = [];
    if (application.type === "irn") {
      toIssue.push("irn");
    } else if (application.type === "brn") {
      if (irnData && !hasActiveIrn) toIssue.push("irn");
      toIssue.push("brn");
    } else if (application.type === "tmv") {
      if (irnData && !hasActiveIrn) toIssue.push("irn");
      if (brnData && !hasActiveBrn) toIssue.push("brn");
      toIssue.push("tmv");
    }

    const insertedCredentialIds: string[] = [];
    const issuedCredentials: { type: string; credential_number: string }[] = [];

    // The credentials API has no multi-statement transaction support, so this
    // loop performs a manual rollback (deleting anything already inserted) if
    // any step fails, instead of leaving partial credentials with no status update.
    try {
      for (const type of toIssue) {
        const credentialNumber = await generateCredentialNumber(
          type.toUpperCase() as "IRN" | "BRN" | "TMV",
          adminSupabase
        );

        const { data: inserted, error: insertError } = await adminSupabase
          .from("credentials")
          .insert({
            user_id: application.user_id,
            application_id: applicationId,
            type,
            credential_number: credentialNumber,
            status: "active",
            issued_at: new Date().toISOString(),
          })
          .select("id, credential_number")
          .single();

        if (insertError || !inserted) throw insertError ?? new Error("Credential insert failed");

        insertedCredentialIds.push(inserted.id);
        issuedCredentials.push({ type, credential_number: inserted.credential_number });
      }

      const { error: statusError } = await adminSupabase
        .from("applications")
        .update({ status: "approved", reviewed_by: adminId, reviewed_at: new Date().toISOString() })
        .eq("id", applicationId);

      if (statusError) throw statusError;
    } catch (err) {
      if (insertedCredentialIds.length > 0) {
        await adminSupabase.from("credentials").delete().in("id", insertedCredentialIds);
      }
      throw err;
    }

    await Promise.all(
      issuedCredentials.map((c) =>
        adminSupabase.from("activity_log").insert({
          application_id: applicationId,
          action: "credential_issued",
          performed_by: adminId,
          notes: `Credential ${c.credential_number} issued by admin ${adminName}`,
        })
      )
    );

    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("full_name")
      .eq("id", application.user_id)
      .single();
    const { data: userData } = await adminSupabase.auth.admin.getUserById(application.user_id);

    if (userData.user?.email) {
      try {
        await sendApprovedEmail(
          userData.user.email,
          profile?.full_name ?? "there",
          application.type,
          issuedCredentials.map((c) => ({ type: c.type, credentialNumber: c.credential_number }))
        );
      } catch {
        // Email delivery is best-effort and should never block approval.
      }
    }

    revalidateApplication(applicationId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to approve application. Please try again." };
  }
}

export async function saveAdminNotes(applicationId: string, notes: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const adminSupabase = createAdminClient();

    const { error } = await adminSupabase
      .from("applications")
      .update({ admin_notes: notes })
      .eq("id", applicationId);

    if (error) throw error;

    return { success: true };
  } catch {
    return { success: false, error: "Failed to save notes. Please try again." };
  }
}
