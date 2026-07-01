import { createClient } from "@/lib/supabase/server";
import { SettingsClient } from "@/components/dashboard/settings/SettingsClient";

export default async function SettingsPage() {
  const supabase = createClient();

  let userId = "";
  let email = "";
  let fullName = "";
  let phone = "";
  let country = "";
  let dateOfBirth = "";
  let role: string | null = null;
  let createdAt: string | null = null;

  try {
    const { data: auth } = await supabase.auth.getUser();

    if (auth.user) {
      userId = auth.user.id;
      email = auth.user.email ?? "";

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone, country, date_of_birth, role, created_at")
        .eq("id", auth.user.id)
        .single();

      fullName = profile?.full_name ?? "";
      phone = profile?.phone ?? "";
      country = profile?.country ?? "";
      dateOfBirth = profile?.date_of_birth ?? "";
      role = profile?.role ?? null;
      createdAt = profile?.created_at ?? null;
    }
  } catch {
    // Profile may not exist yet — render with sensible defaults.
  }

  return (
    <SettingsClient
      userId={userId}
      email={email}
      fullName={fullName}
      phone={phone}
      country={country}
      dateOfBirth={dateOfBirth}
      role={role}
      createdAt={createdAt}
    />
  );
}
