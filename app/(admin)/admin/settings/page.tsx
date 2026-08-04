import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SettingsPageClient } from "@/components/admin/settings/SettingsPageClient";

export default async function AdminSettingsPage() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/admin");
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();

  if (!profile || profile.role !== "super_admin") {
    redirect("/admin");
  }

  const currentAdminId = auth.user.id;
  const currentAdminEmail = auth.user.email ?? "";

  const adminSupabase = createAdminClient();

  const [
    { count: totalUsers },
    { count: totalApplications },
    { count: totalCredentials },
    { data: adminProfiles },
    { data: settingsRows },
  ] = await Promise.all([
    adminSupabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "user"),
    adminSupabase.from("applications").select("id", { count: "exact", head: true }).not("submitted_at", "is", null),
    adminSupabase.from("credentials").select("id", { count: "exact", head: true }).eq("status", "active"),
    adminSupabase
      .from("profiles")
      .select("id, full_name, role, created_at")
      .in("role", ["admin", "super_admin"])
      .order("role", { ascending: false })
      .order("created_at", { ascending: true }),
    adminSupabase.from("platform_settings").select("key, value, description").order("key"),
  ]);

  const admins = adminProfiles ?? [];
  const platformSettings = settingsRows ?? [];

  const [emailEntries, actionCountEntries] = await Promise.all([
    Promise.all(
      admins.map(async (a) => {
        const { data } = await adminSupabase.auth.admin.getUserById(a.id);
        return [a.id, data.user?.email ?? null] as const;
      })
    ),
    Promise.all(
      admins.map(async (a) => {
        const { count } = await adminSupabase
          .from("activity_log")
          .select("id", { count: "exact", head: true })
          .eq("performed_by", a.id);
        return [a.id, count ?? 0] as const;
      })
    ),
  ]);

  const emailMap = new Map(emailEntries);
  const actionsMap = new Map(actionCountEntries);

  const adminRows = admins.map((a) => ({
    id: a.id,
    fullName: a.full_name,
    email: emailMap.get(a.id) ?? null,
    role: a.role,
    createdAt: a.created_at,
    actionsCount: actionsMap.get(a.id) ?? 0,
  }));

  return (
    <SettingsPageClient
      currentAdminId={currentAdminId}
      currentAdminEmail={currentAdminEmail}
      admins={adminRows}
      stats={{
        totalUsers: totalUsers ?? 0,
        totalApplications: totalApplications ?? 0,
        totalCredentials: totalCredentials ?? 0,
      }}
      platformSettings={platformSettings}
    />
  );
}
