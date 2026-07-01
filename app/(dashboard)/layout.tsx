import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { MobileNav } from "@/components/dashboard/MobileNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();

  let fullName: string | null = null;
  let role: string | null = "user";

  try {
    const { data: auth } = await supabase.auth.getUser();
    if (auth.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", auth.user.id)
        .single();

      fullName = profile?.full_name ?? null;
      role = profile?.role ?? "user";
    }
  } catch {
    // Profile may not exist yet — render with sensible defaults.
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <Sidebar fullName={fullName} role={role} />
      <MobileNav fullName={fullName} role={role} />

      <main className="min-h-screen px-6 pb-10 pt-20 lg:ml-64 lg:px-12 lg:pb-12 lg:pt-10">
        {children}
      </main>
    </div>
  );
}
