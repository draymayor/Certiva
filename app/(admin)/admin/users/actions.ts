"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { success: true } | { success: false; error: string };
type Role = "user" | "admin" | "super_admin";

async function requireSuperAdmin(): Promise<{ adminId: string; adminName: string }> {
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

  if (!adminProfile || adminProfile.role !== "super_admin") {
    throw new Error("Unauthorized");
  }

  return { adminId: auth.user.id, adminName: adminProfile.full_name ?? "Certiva Admin" };
}

function revalidateUsers(userId: string) {
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
}

export async function changeUserRole(userId: string, newRole: Role): Promise<ActionResult> {
  try {
    const { adminId, adminName } = await requireSuperAdmin();

    if (userId === adminId) {
      return { success: false, error: "You cannot change your own role." };
    }

    const adminSupabase = createAdminClient();

    const { data: target, error: fetchError } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();

    if (fetchError || !target) throw fetchError ?? new Error("User not found");

    const oldRole = target.role;

    const { error } = await adminSupabase
      .from("profiles")
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      user_id: userId,
      action: "role_changed",
      performed_by: adminId,
      notes: `Role changed from ${oldRole} to ${newRole} by ${adminName}`,
    });

    revalidateUsers(userId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to change role. Please try again." };
  }
}

export async function flagAccount(userId: string): Promise<ActionResult> {
  try {
    const { adminId } = await requireSuperAdmin();

    if (userId === adminId) {
      return { success: false, error: "You cannot perform danger zone actions on your own account." };
    }

    const adminSupabase = createAdminClient();

    const { error } = await adminSupabase
      .from("profiles")
      .update({ is_flagged: true, updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (error) throw error;

    await adminSupabase.from("activity_log").insert({
      user_id: userId,
      action: "account_flagged",
      performed_by: adminId,
      notes: "Account flagged for review",
    });

    revalidateUsers(userId);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to flag account. Please try again." };
  }
}
