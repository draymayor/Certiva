import { createClient } from "@/lib/supabase/server";
import { ProgressTracker } from "@/components/dashboard/credentials/ProgressTracker";
import {
  InProgressSection,
  type InProgressApplication,
} from "@/components/dashboard/credentials/InProgressSection";
import {
  IssuedCredentialsGrid,
  type IssuedCredential,
} from "@/components/dashboard/credentials/IssuedCredentialsGrid";
import { AddMoreCredentials } from "@/components/dashboard/credentials/AddMoreCredentials";
import { EmptyCredentialsState } from "@/components/dashboard/credentials/EmptyCredentialsState";

export default async function CredentialsPage() {
  const supabase = createClient();

  let credentials: IssuedCredential[] = [];
  let inProgressApplications: InProgressApplication[] = [];

  try {
    const { data: auth } = await supabase.auth.getUser();

    if (auth.user) {
      const [{ data: credentialRows }, { data: applicationRows }] = await Promise.all([
        supabase
          .from("credentials")
          .select(
            "id, type, credential_number, status, issued_at, expires_at, suspended_at, suspended_reason, certificate_path, application_id"
          )
          .eq("user_id", auth.user.id)
          .order("issued_at", { ascending: false }),
        supabase
          .from("applications")
          .select("id, type, status, payment_status, created_at")
          .eq("user_id", auth.user.id)
          .not("status", "in", "(approved,rejected)")
          .not("submitted_at", "is", null)
          .order("created_at", { ascending: false }),
      ]);

      credentials = credentialRows ?? [];
      inProgressApplications = applicationRows ?? [];
    }
  } catch {
    // Tables may not exist yet — render with empty state defaults.
  }

  const issuedCredentials = credentials.filter(
    (c) => c.status === "active" || c.status === "suspended"
  );

  const heldTypes = Array.from(new Set(issuedCredentials.map((c) => c.type.toLowerCase())));
  const pendingTypes = Array.from(
    new Set(inProgressApplications.map((a) => a.type.toLowerCase()))
  );

  const stepState = (type: "irn" | "brn" | "tmv") => {
    if (heldTypes.includes(type)) return "active" as const;
    if (pendingTypes.includes(type)) return "pending" as const;
    return "not_started" as const;
  };

  const states = {
    irn: stepState("irn"),
    brn: stepState("brn"),
    tmv: stepState("tmv"),
  };

  const isFullyEmpty = credentials.length === 0 && inProgressApplications.length === 0;
  const hasInProgress = inProgressApplications.length > 0;

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-[28px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
          My Credentials
        </h1>
        <p className="mt-1 text-[15px] text-[#64748B]">
          All your verified Certiva credentials and their current status.
        </p>
      </div>

      <ProgressTracker states={states} />

      {isFullyEmpty ? (
        <EmptyCredentialsState />
      ) : (
        <>
          <InProgressSection applications={inProgressApplications} />
          <IssuedCredentialsGrid
            credentials={issuedCredentials}
            hasInProgressSection={hasInProgress}
          />
        </>
      )}

      <AddMoreCredentials heldTypes={heldTypes} />
    </div>
  );
}
