import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  ApplicationsExplorer,
  type ApplicationRow,
} from "@/components/dashboard/applications/ApplicationsExplorer";

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div
      className="rounded-[12px] border border-border bg-white px-5 py-4"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
    >
      <p
        className="text-[11px] font-semibold uppercase text-[#94A3B8]"
        style={{ letterSpacing: "0.08em" }}
      >
        {label}
      </p>
      <p className="mt-1 text-[28px] font-bold" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

export default async function ApplicationsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Query with the service-role client, explicitly filtered by the
  // authenticated user's id. RLS on `applications`/`credentials` already
  // scopes rows to `user_id = auth.uid()`, but this route previously lived
  // outside the middleware's protected matcher (only /dashboard/*, /apply/*,
  // /credentials/*, /settings/*, /admin/* get session-cookie refresh), so a
  // stale/missing auth.uid() in the request context could make the
  // RLS-scoped query silently return zero rows instead of erroring. Using
  // the admin client with an explicit .eq("user_id", user.id) filter avoids
  // depending on auth.uid() being correctly populated for this read.
  const adminSupabase = createAdminClient();

  const { data, error } = await adminSupabase
    .from("applications")
    .select(
      `
      id, type, status, payment_status,
      payment_amount, submitted_at,
      created_at, more_info_message,
      rejection_reason, resubmission_count,
      credentials ( id, credential_number, status )
    `
    )
    .eq("user_id", user.id)
    .not("submitted_at", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load applications:", error);
  }

  const applications: ApplicationRow[] = (data ?? []).map((a) => {
    const credential = Array.isArray(a.credentials) ? a.credentials[0] : a.credentials;
    return {
      id: a.id,
      type: a.type,
      status: a.status,
      payment_status: a.payment_status,
      payment_amount: a.payment_amount,
      submitted_at: a.submitted_at,
      created_at: a.created_at,
      more_info_message: a.more_info_message,
      rejection_reason: a.rejection_reason,
      resubmission_count: a.resubmission_count ?? 0,
      credential_id: credential?.id ?? null,
      credential_number: credential?.credential_number ?? null,
      credential_status: credential?.status ?? null,
    };
  });

  const total = applications.length;
  const pending = applications.filter((a) =>
    ["pending", "in_review", "more_info_required"].includes(a.status)
  ).length;
  const approved = applications.filter((a) => a.status === "approved").length;
  const rejected = applications.filter((a) => a.status === "rejected").length;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
          Applications
        </h1>
        <p className="mt-1 text-[15px] text-[#64748B]">
          Track all your verification applications and their current status.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="TOTAL" value={total} color="#1E293B" />
        <StatCard label="PENDING" value={pending} color="#3B5BDB" />
        <StatCard label="APPROVED" value={approved} color="#10B981" />
        <StatCard label="REJECTED" value={rejected} color="#EF4444" />
      </div>

      <ApplicationsExplorer applications={applications} />
    </div>
  );
}
