import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const credential = request.nextUrl.searchParams.get("credential")?.toUpperCase().trim();

  if (!credential) {
    return NextResponse.json({ found: false, error: "No credential provided" }, { status: 400 });
  }

  const validFormat = /^(IRN|BRN|TMV)-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(credential);
  if (!validFormat) {
    return NextResponse.json({ found: false, error: "Invalid credential format" }, { status: 400 });
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ found: false });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const { data: cred, error } = await supabase
    .from("credentials")
    .select(
      `
      credential_number,
      type,
      status,
      issued_at,
      expires_at,
      profiles!credentials_user_id_fkey (
        full_name
      )
    `
    )
    .eq("credential_number", credential)
    .single();

  if (error || !cred) {
    return NextResponse.json({ found: false });
  }

  const profile = Array.isArray(cred.profiles) ? cred.profiles[0] : cred.profiles;

  return NextResponse.json({
    found: true,
    credential_number: cred.credential_number,
    type: cred.type.toUpperCase(),
    status: cred.status,
    full_name: profile?.full_name ?? null,
    issued_at: cred.issued_at,
    expires_at: cred.expires_at ?? null,
  });
}
