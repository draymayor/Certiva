"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  sendSuspendedEmail,
  sendReinstatedEmail,
  sendRevokedEmail,
} from "@/lib/resend/emails";

type ActionResult = { success: true } | { success: false; error: string };

async function requireAdmin(): Promise<{ adminId: string; role: string }> {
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

  return { adminId: auth.user.id, role: adminProfile.role };
}

function revalidateCredentials(credentialId: string) {
  revalidatePath("/admin/credentials");
  revalidatePath(`/admin/credentials/${credentialId}`);
}

async function getHolderEmailAndName(
  adminSupabase: ReturnType<typeof createAdminClient>,
  userId: string
): Promise<{ email: string | null; fullName: string }> {
  const [{ data: profile }, { data: userData }] = await Promise.all([
    adminSupabase.from("profiles").select("full_name").eq("id", userId).single(),
    adminSupabase.auth.admin.getUserById(userId),
  ]);

  return { email: userData.user?.email ?? null, fullName: profile?.full_name ?? "there" };
}

export async function suspendCredential(credentialId: string, reason: string): Promise<ActionResult> {
  if (reason.trim().length < 10) {
    return { success: false, error: "Please provide at least 10 characters." };
  }

  try {
    const { adminId } = await requireAdmin();
    const adminSupabase = createAdminClient();

    const { data: credential, error: fetchError } = await adminSupabase
      .from("credentials")
      .select("user_id, type, credential_number")
      .eq("id", credentialId)
      .single();

    if (fetchError || !credential) throw fetchError ?? new Error("Credential not found");

    const { error } = await adminSupabase
      .from("credentials")
      .update({
        status: "suspended",
        suspended_at: new Date().toISOString(),
        suspended_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq("id", credentialId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      credential_id: credentialId,
      user_id: credential.user_id,
      action: "credential_suspended",
      performed_by: adminId,
      notes: reason,
    });

    const { email, fullName } = await getHolderEmailAndName(adminSupabase, credential.user_id);
    if (email) {
      try {
        await sendSuspendedEmail(email, fullName, credential.type, credential.credential_number, reason);
      } catch {
        // Email delivery is best-effort and should never block the status update.
      }
    }

    revalidateCredentials(credentialId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to suspend credential. Please try again." };
  }
}

export async function reinstateCredential(credentialId: string, notes: string): Promise<ActionResult> {
  try {
    const { adminId } = await requireAdmin();
    const adminSupabase = createAdminClient();

    const { data: credential, error: fetchError } = await adminSupabase
      .from("credentials")
      .select("user_id, type, credential_number")
      .eq("id", credentialId)
      .single();

    if (fetchError || !credential) throw fetchError ?? new Error("Credential not found");

    const { error } = await adminSupabase
      .from("credentials")
      .update({
        status: "active",
        suspended_at: null,
        suspended_reason: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", credentialId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      credential_id: credentialId,
      user_id: credential.user_id,
      action: "credential_reinstated",
      performed_by: adminId,
      notes: notes || null,
    });

    const { email, fullName } = await getHolderEmailAndName(adminSupabase, credential.user_id);
    if (email) {
      try {
        await sendReinstatedEmail(email, fullName, credential.type, credential.credential_number);
      } catch {
        // Email delivery is best-effort and should never block the status update.
      }
    }

    revalidateCredentials(credentialId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to reinstate credential. Please try again." };
  }
}

export async function revokeCredential(credentialId: string, reason: string): Promise<ActionResult> {
  if (reason.trim().length < 20) {
    return { success: false, error: "Please provide at least 20 characters." };
  }

  try {
    const { adminId, role } = await requireAdmin();
    if (role !== "super_admin") {
      return { success: false, error: "Only super admins can permanently revoke credentials." };
    }

    const adminSupabase = createAdminClient();

    const { data: credential, error: fetchError } = await adminSupabase
      .from("credentials")
      .select("user_id, type, credential_number")
      .eq("id", credentialId)
      .single();

    if (fetchError || !credential) throw fetchError ?? new Error("Credential not found");

    const { error } = await adminSupabase
      .from("credentials")
      .update({ status: "revoked", updated_at: new Date().toISOString() })
      .eq("id", credentialId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      credential_id: credentialId,
      user_id: credential.user_id,
      action: "credential_revoked",
      performed_by: adminId,
      notes: reason,
    });

    const { email, fullName } = await getHolderEmailAndName(adminSupabase, credential.user_id);
    if (email) {
      try {
        await sendRevokedEmail(email, fullName, credential.type, credential.credential_number, reason);
      } catch {
        // Email delivery is best-effort and should never block the status update.
      }
    }

    revalidateCredentials(credentialId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to revoke credential. Please try again." };
  }
}
