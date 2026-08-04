"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { changeUserRole } from "@/app/(admin)/admin/users/actions";

type AdminRole = "admin" | "super_admin";
type ActionResult =
  | { success: true; fullName: string }
  | { success: false; error: string };
type SimpleResult = { success: true } | { success: false; error: string };

async function requireSuperAdmin(): Promise<{ adminId: string }> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    throw new Error("Unauthorized");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (!profile || profile.role !== "super_admin") {
    throw new Error("Unauthorized");
  }

  return { adminId: auth.user.id };
}

export async function addAdminByEmail(email: string, role: AdminRole): Promise<ActionResult> {
  try {
    const { adminId } = await requireSuperAdmin();
    const adminSupabase = createAdminClient();

    const trimmedEmail = email.trim().toLowerCase();
    const { data: usersList } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });
    const match = usersList.users.find((u) => u.email?.toLowerCase() === trimmedEmail);

    if (!match) {
      return { success: false, error: "No Certiva account found with this email." };
    }

    if (match.id === adminId) {
      return { success: false, error: "You cannot change your own role." };
    }

    const { data: targetProfile } = await adminSupabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", match.id)
      .single();

    if (!targetProfile) {
      return { success: false, error: "No Certiva account found with this email." };
    }

    if (targetProfile.role === "admin" || targetProfile.role === "super_admin") {
      return { success: false, error: "This user is already an admin." };
    }

    const result = await changeUserRole(match.id, role);
    if (!result.success) {
      return result;
    }

    revalidatePath("/admin/settings");
    revalidatePath("/admin/users");

    return { success: true, fullName: targetProfile.full_name ?? "User" };
  } catch {
    return { success: false, error: "Failed to add admin. Please try again." };
  }
}

export async function removeAdmin(userId: string): Promise<SimpleResult> {
  try {
    await requireSuperAdmin();

    const result = await changeUserRole(userId, "user");
    if (!result.success) {
      return result;
    }

    revalidatePath("/admin/settings");
    revalidatePath("/admin/users");

    return { success: true };
  } catch {
    return { success: false, error: "Failed to remove admin. Please try again." };
  }
}

// Generic single-row editor for platform_settings, used by every row on the
// "Payment Settings" and "Platform Configuration" cards. Existing rows only
// (see supabase/migrations/20260804_platform_settings.sql) — this updates,
// it never inserts a new key.
export async function updatePlatformSetting(key: string, value: string): Promise<SimpleResult> {
  try {
    const { adminId } = await requireSuperAdmin();
    const adminSupabase = createAdminClient();

    const { error } = await adminSupabase
      .from("platform_settings")
      .update({ value, updated_at: new Date().toISOString(), updated_by: adminId })
      .eq("key", key);

    if (error) {
      return { success: false, error: "That didn't save. Try again in a moment." };
    }

    revalidatePath("/admin/settings");
    if (key === "paypal_email") {
      revalidatePath("/apply/irn");
      revalidatePath("/apply/brn");
      revalidatePath("/apply/tmv");
    }

    return { success: true };
  } catch {
    return { success: false, error: "Failed to save. Please try again." };
  }
}
