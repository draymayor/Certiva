import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { credentialStatusPill } from "@/lib/dashboard";
import { CertificateCard } from "@/components/dashboard/credentials/CertificateCard";
import { CredentialDetailsPanel } from "@/components/dashboard/credentials/CredentialDetailsPanel";
import { DownloadCertificateButton } from "@/components/dashboard/credentials/DownloadCertificateButton";

export default async function CredentialDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/dashboard/credentials");
  }

  const { data: credential } = await supabase
    .from("credentials")
    .select(
      "id, type, credential_number, status, issued_at, expires_at, suspended_at, suspended_reason, certificate_path, user_id"
    )
    .eq("id", params.id)
    .eq("user_id", auth.user!.id)
    .single();

  if (!credential) {
    redirect("/dashboard/credentials");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, country")
    .eq("id", credential.user_id)
    .single();

  const fullName: string | null = profile?.full_name ?? null;
  const country: string | null = profile?.country ?? null;

  const statusPill = credentialStatusPill(credential.status);

  return (
    <div>
      <Link
        href="/dashboard/credentials"
        className="mb-6 inline-block text-sm font-medium text-primary"
      >
        ← My Credentials
      </Link>

      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">
            {credential.type.toUpperCase()} —{" "}
            <span className="font-mono">{credential.credential_number}</span>
          </h1>
          <span
            className={`mt-2 inline-flex w-fit rounded-badge px-2.5 py-1 text-xs font-semibold ${statusPill.classes}`}
          >
            ● {statusPill.label}
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/verify?credential=${encodeURIComponent(credential.credential_number)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-input border-[1.5px] border-border bg-white px-5 py-2.5 text-center text-sm font-medium text-body transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            Verify Public Listing →
          </Link>
          <DownloadCertificateButton
            credentialId={credential.id}
            type={credential.type}
            credentialNumber={credential.credential_number}
          />
        </div>
      </div>

      <div className="flex flex-col gap-10 lg:flex-row">
        <div className="lg:w-[60%]">
          <CertificateCard
            credential={{
              id: credential.id,
              type: credential.type,
              credential_number: credential.credential_number,
              status: credential.status,
              issued_at: credential.issued_at,
              expires_at: credential.expires_at,
              full_name: fullName,
            }}
          />
        </div>

        <div className="lg:w-[40%]">
          <CredentialDetailsPanel
            credential={{
              type: credential.type,
              credential_number: credential.credential_number,
              status: credential.status,
              issued_at: credential.issued_at,
              expires_at: credential.expires_at,
              suspended_reason: credential.suspended_reason,
              country,
            }}
          />
        </div>
      </div>
    </div>
  );
}
