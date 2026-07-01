import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DisputesPageClient } from "@/components/admin/disputes/DisputesPageClient";

type ProfileRelation = { full_name: string | null } | { full_name: string | null }[] | null;

function oneOf(rel: ProfileRelation): { full_name: string | null } | null {
  if (!rel) return null;
  return Array.isArray(rel) ? rel[0] ?? null : rel;
}

type RawActivity = {
  id: string;
  action: string;
  notes: string | null;
  created_at: string;
  application_id: string | null;
  credential_id: string | null;
  user_id: string | null;
  performed_by: string | null;
  subject: ProfileRelation;
  admin: ProfileRelation;
};

type RawCredential = {
  id: string;
  type: string;
  credential_number: string;
  status: string;
  suspended_at: string | null;
  suspended_reason: string | null;
  user_id: string;
  holder: ProfileRelation;
};

type RawApplication = {
  id: string;
  type: string;
  rejection_reason: string | null;
  reviewed_at: string | null;
  resubmission_count: number;
  user_id: string;
  applicant: ProfileRelation;
};

export default async function AdminDisputesPage() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  let role: string | null = null;
  if (auth.user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    role = profile?.role ?? null;
  }

  const adminSupabase = createAdminClient();

  const [{ data: activityRaw }, { data: credentialsRaw }, { data: applicationsRaw }] = await Promise.all([
    adminSupabase
      .from("activity_log")
      .select(
        "id, action, notes, created_at, application_id, credential_id, user_id, performed_by, subject:profiles!activity_log_user_id_fkey(full_name), admin:profiles!activity_log_performed_by_fkey(full_name)"
      )
      .in("action", ["account_flagged", "credential_suspended", "credential_revoked", "application_rejected"])
      .order("created_at", { ascending: false }),
    adminSupabase
      .from("credentials")
      .select(
        "id, type, credential_number, status, suspended_at, suspended_reason, user_id, holder:profiles!credentials_user_id_fkey(full_name)"
      )
      .in("status", ["suspended", "revoked"])
      .order("suspended_at", { ascending: false, nullsFirst: false }),
    adminSupabase
      .from("applications")
      .select(
        "id, type, rejection_reason, reviewed_at, resubmission_count, user_id, applicant:profiles!applications_user_id_fkey(full_name)"
      )
      .eq("status", "rejected")
      .order("reviewed_at", { ascending: false, nullsFirst: false }),
  ]);

  const activityRows = (activityRaw ?? []) as unknown as RawActivity[];
  const credentialRows = (credentialsRaw ?? []) as unknown as RawCredential[];
  const applicationRows = (applicationsRaw ?? []) as unknown as RawApplication[];

  const uniqueUserIds = Array.from(
    new Set(
      [
        ...activityRows.map((r) => r.user_id),
        ...credentialRows.map((c) => c.user_id),
        ...applicationRows.map((a) => a.user_id),
      ].filter((id): id is string => !!id)
    )
  );

  const emailEntries = await Promise.all(
    uniqueUserIds.map(async (userId) => {
      const { data } = await adminSupabase.auth.admin.getUserById(userId);
      return [userId, data.user?.email ?? null] as const;
    })
  );
  const emailMap = new Map(emailEntries);

  const normalizedActivity = activityRows.map((r) => {
    const subject = oneOf(r.subject);
    const admin = oneOf(r.admin);
    return {
      id: r.id,
      action: r.action,
      notes: r.notes,
      createdAt: r.created_at,
      applicationId: r.application_id,
      credentialId: r.credential_id,
      subjectUserId: r.user_id,
      subjectName: subject?.full_name ?? null,
      subjectEmail: r.user_id ? emailMap.get(r.user_id) ?? null : null,
      flaggedByName: admin?.full_name ?? null,
    };
  });

  const normalizedCredentials = credentialRows.map((c) => {
    const holder = oneOf(c.holder);
    return {
      id: c.id,
      type: c.type,
      credentialNumber: c.credential_number,
      status: c.status,
      suspendedAt: c.suspended_at,
      suspendedReason: c.suspended_reason,
      fullName: holder?.full_name ?? null,
      email: emailMap.get(c.user_id) ?? null,
    };
  });

  const normalizedApplications = applicationRows.map((a) => {
    const applicant = oneOf(a.applicant);
    return {
      id: a.id,
      type: a.type,
      rejectionReason: a.rejection_reason,
      reviewedAt: a.reviewed_at,
      resubmissionCount: a.resubmission_count,
      fullName: applicant?.full_name ?? null,
      email: emailMap.get(a.user_id) ?? null,
    };
  });

  const counts = {
    flaggedAccounts: normalizedActivity.filter((r) => r.action === "account_flagged").length,
    suspensions: normalizedActivity.filter((r) => r.action === "credential_suspended").length,
    revocations: normalizedActivity.filter((r) => r.action === "credential_revoked").length,
    rejections: normalizedActivity.filter((r) => r.action === "application_rejected").length,
  };

  return (
    <DisputesPageClient
      role={role}
      activityRows={normalizedActivity}
      credentialRows={normalizedCredentials}
      applicationRows={normalizedApplications}
      counts={counts}
    />
  );
}
