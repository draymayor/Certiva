import { createClient } from "@/lib/supabase/server";
import { GetVerifiedDropdown } from "@/components/dashboard/GetVerifiedDropdown";
import { StatsRow } from "@/components/dashboard/StatsRow";
import { CredentialCard, type Credential } from "@/components/dashboard/CredentialCard";
import { EmptyCredentials } from "@/components/dashboard/EmptyCredentials";
import { ApplicationsTable, type Application } from "@/components/dashboard/ApplicationsTable";
import { GetStartedBanner } from "@/components/dashboard/GetStartedBanner";
import Link from "next/link";

export default async function DashboardOverviewPage() {
  const supabase = createClient();

  let fullName: string | null = null;
  let createdAt: string | null = null;
  let credentials: Credential[] = [];
  let applications: Application[] = [];

  try {
    const { data: auth } = await supabase.auth.getUser();

    if (auth.user) {
      const [{ data: profile }, { data: credentialRows }, { data: applicationRows }] =
        await Promise.all([
          supabase.from("profiles").select("full_name, created_at").eq("id", auth.user.id).single(),
          supabase
            .from("credentials")
            .select("id, type, credential_number, status, issued_at")
            .eq("user_id", auth.user.id),
          supabase
            .from("applications")
            .select("id, type, status, payment_status, submitted_at, created_at")
            .eq("user_id", auth.user.id)
            .not("submitted_at", "is", null)
            .order("created_at", { ascending: false }),
        ]);

      fullName = profile?.full_name ?? null;
      createdAt = profile?.created_at ?? null;
      credentials = credentialRows ?? [];
      applications = applicationRows ?? [];
    }
  } catch {
    // Tables may not exist yet — render with empty state defaults.
  }

  const firstName = fullName?.trim().split(/\s+/)[0] || "there";
  const activeCredentialsCount = credentials.filter((c) => c.status === "active").length;
  const verificationPercent = Math.round((activeCredentialsCount / 3) * 100);

  const applicationCounts = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    approved: applications.filter((a) => a.status === "approved").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  const showGetStarted = credentials.length === 0 && applications.length === 0;
  const visibleCredentials = credentials.slice(0, 3);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
            Overview
          </h1>
          <p className="mt-1 text-[15px] text-[#64748B]">Welcome back, {firstName}.</p>
        </div>
        <GetVerifiedDropdown />
      </div>

      <div className="mt-8">
        <StatsRow
          activeCredentialsCount={activeCredentialsCount}
          applicationCounts={applicationCounts}
          verificationPercent={verificationPercent}
          createdAt={createdAt}
        />
      </div>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-heading">My Credentials</h2>
          <Link href="/dashboard/credentials" className="text-sm font-medium text-primary">
            View all →
          </Link>
        </div>

        {visibleCredentials.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCredentials.map((credential) => (
              <CredentialCard key={credential.id} credential={credential} />
            ))}
          </div>
        ) : (
          <EmptyCredentials />
        )}
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-heading">Recent Applications</h2>
          <Link href="/dashboard/applications" className="text-sm font-medium text-primary">
            View all →
          </Link>
        </div>

        <ApplicationsTable applications={applications} />
      </section>

      {showGetStarted && <GetStartedBanner />}
    </div>
  );
}
