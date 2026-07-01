import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return NextResponse.json({ found: false }, { status: 401 });
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();

  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    return NextResponse.json({ found: false }, { status: 403 });
  }

  const email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ found: false });
  }

  const adminSupabase = createAdminClient();
  const { data: usersList } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });
  const match = usersList.users.find((u) => u.email?.toLowerCase() === email);

  if (!match) {
    return NextResponse.json({ found: false });
  }

  const { data: profileRow } = await adminSupabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", match.id)
    .single();

  return NextResponse.json({
    found: true,
    full_name: profileRow?.full_name ?? null,
    role: profileRow?.role ?? null,
  });
}
