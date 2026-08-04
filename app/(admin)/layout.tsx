import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Sidebar } from "@/components/admin/Sidebar";
import { MobileNav } from "@/components/admin/MobileNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();

  let fullName: string | null = null;
  let role: string | null = null;
  let pendingCount = 0;

  const { data: auth } = await supabase.auth.getUser();

  if (auth.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", auth.user.id)
      .single();

    fullName = profile?.full_name ?? null;
    role = profile?.role ?? null;

    const adminSupabase = createAdminClient();
    const { count } = await adminSupabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "in_review", "more_info_required"])
      .not("submitted_at", "is", null);

    pendingCount = count ?? 0;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFF]">
      <Sidebar fullName={fullName} role={role} pendingCount={pendingCount} />
      <MobileNav fullName={fullName} role={role} pendingCount={pendingCount} />

      <main className="min-h-screen bg-[#F8FAFF] px-5 pb-10 pt-[76px] lg:ml-[260px] lg:px-12 lg:pb-12 lg:pt-10">
        {children}
      </main>
    </div>
  );
}
