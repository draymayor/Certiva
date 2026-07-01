import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { renderToStream } from "@react-pdf/renderer";
import { CertificatePDF } from "@/lib/pdf/certificate";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const adminSupabase = createAdminClient();

  const { data: credential } = await adminSupabase
    .from("credentials")
    .select(
      `
      id, type, credential_number, status, issued_at, expires_at, user_id,
      profiles!credentials_user_id_fkey (
        full_name
      )
    `
    )
    .eq("id", params.id)
    .single();

  if (!credential) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { data: profile } = await adminSupabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  const isOwner = credential.user_id === auth.user.id;
  const isAdmin = ["admin", "super_admin"].includes(profile?.role ?? "");

  if (!isOwner && !isAdmin) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://certiva.space";
  const verifyUrl = `${appUrl}/verify?credential=${credential.credential_number}`;

  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 72,
    margin: 1,
    color: {
      dark: "#1E293B",
      light: "#FFFFFF",
    },
  });

  const holderProfile = Array.isArray(credential.profiles) ? credential.profiles[0] : credential.profiles;

  const stream = await renderToStream(
    <CertificatePDF
      credentialNumber={credential.credential_number}
      type={credential.type as "irn" | "brn" | "tmv"}
      holderName={holderProfile?.full_name ?? "Verified Holder"}
      status={credential.status}
      issuedAt={credential.issued_at}
      expiresAt={credential.expires_at}
      verifyUrl={verifyUrl}
      qrDataUrl={qrDataUrl}
    />
  );

  const chunks: Buffer[] = [];
  for await (const chunk of stream as unknown as AsyncIterable<Buffer>) {
    chunks.push(Buffer.from(chunk));
  }
  const pdfBuffer = Buffer.concat(chunks);

  const filename = `certiva-${credential.type.toUpperCase()}-${credential.credential_number}.pdf`;

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": pdfBuffer.length.toString(),
    },
  });
}
