import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CREDENTIAL_TYPE_NAMES } from "@/lib/dashboard";
import { NotificationsList, type Notification } from "@/components/dashboard/notifications/NotificationsList";

const APPLICATION_ACTIONS = new Set([
  "application_submitted",
  "application_resubmitted",
  "payment_confirmed",
  "status_changed",
  "more_info_requested",
  "application_rejected",
]);

function applicationNotification(
  action: string,
  notes: string | null,
  typeLabel: string,
  applicationType: string,
  applicationId: string
): Omit<Notification, "id" | "time"> {
  const href = `/apply/${applicationType}/status/${applicationId}`;

  switch (action) {
    case "application_submitted":
      return {
        category: "Application",
        title: "Application submitted",
        body: `Your ${typeLabel} application has been submitted and is pending review.`,
        href,
      };
    case "application_resubmitted":
      return {
        category: "Application",
        title: "Application resubmitted",
        body: `Your updated ${typeLabel} application has been resubmitted for review.`,
        href,
      };
    case "payment_confirmed":
      return {
        category: "Application",
        title: "Payment confirmed",
        body: `Your payment for the ${typeLabel} application has been confirmed.`,
        href,
      };
    case "status_changed":
      return {
        category: "Application",
        title: "Application under review",
        body: notes || `Your ${typeLabel} application is now being reviewed by the Certiva team.`,
        href,
      };
    case "more_info_requested":
      return {
        category: "Application",
        title: "More information requested",
        body: notes || `Additional documents are required for your ${typeLabel} application.`,
        href,
      };
    case "application_rejected":
      return {
        category: "Application",
        title: "Application rejected",
        body: notes || `Your ${typeLabel} application was not approved.`,
        href,
      };
    default:
      return { category: "Application", title: "Application update", body: notes || "", href };
  }
}

function credentialNotification(
  action: string,
  notes: string | null,
  typeLabel: string,
  credentialNumber: string,
  credentialId: string
): Omit<Notification, "id" | "time"> {
  const href = `/dashboard/credentials/${credentialId}`;

  switch (action) {
    case "credential_issued":
      return {
        category: "Credential",
        title: `${typeLabel} credential issued`,
        body: `Your ${credentialNumber} has been issued and is now available in My Credentials.`,
        href,
      };
    case "credential_suspended":
      return {
        category: "Credential",
        title: "Credential suspended",
        body: notes || `Your ${credentialNumber} has been suspended.`,
        href,
      };
    case "credential_reinstated":
      return {
        category: "Credential",
        title: "Credential reinstated",
        body: `Your ${credentialNumber} has been reinstated and is active again.`,
        href,
      };
    case "credential_revoked":
      return {
        category: "Credential",
        title: "Credential permanently revoked",
        body: notes || `Your ${credentialNumber} has been permanently revoked.`,
        href,
      };
    default:
      return { category: "Credential", title: "Credential update", body: notes || "", href };
  }
}

export default async function NotificationsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const adminSupabase = createAdminClient();

  const [{ data: applications }, { data: credentials }] = await Promise.all([
    adminSupabase.from("applications").select("id, type").eq("user_id", user.id),
    adminSupabase.from("credentials").select("id, type, credential_number").eq("user_id", user.id),
  ]);

  const applicationMap = new Map((applications ?? []).map((a) => [a.id, a.type]));
  const credentialMap = new Map(
    (credentials ?? []).map((c) => [c.id, { type: c.type, credential_number: c.credential_number }])
  );

  const applicationIds = Array.from(applicationMap.keys());
  const credentialIds = Array.from(credentialMap.keys());

  const notifications: Notification[] = [];

  if (applicationIds.length > 0) {
    const { data: appLogs } = await adminSupabase
      .from("activity_log")
      .select("id, action, notes, created_at, application_id")
      .in("application_id", applicationIds)
      .order("created_at", { ascending: false });

    for (const log of appLogs ?? []) {
      if (!log.application_id || !APPLICATION_ACTIONS.has(log.action)) continue;
      const type = applicationMap.get(log.application_id);
      if (!type) continue;
      const typeLabel = CREDENTIAL_TYPE_NAMES[type.toUpperCase()] ?? type.toUpperCase();
      const built = applicationNotification(log.action, log.notes, typeLabel, type, log.application_id);
      notifications.push({ id: log.id, time: log.created_at, ...built });
    }
  }

  if (credentialIds.length > 0) {
    const { data: credLogs } = await adminSupabase
      .from("activity_log")
      .select("id, action, notes, created_at, credential_id")
      .in("credential_id", credentialIds)
      .order("created_at", { ascending: false });

    for (const log of credLogs ?? []) {
      if (!log.credential_id) continue;
      const credential = credentialMap.get(log.credential_id);
      if (!credential) continue;
      const typeLabel = CREDENTIAL_TYPE_NAMES[credential.type.toUpperCase()] ?? credential.type.toUpperCase();
      const built = credentialNotification(
        log.action,
        log.notes,
        typeLabel,
        credential.credential_number,
        log.credential_id
      );
      notifications.push({ id: log.id, time: log.created_at, ...built });
    }
  }

  notifications.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
          Notifications
        </h1>
        <p className="mt-1 text-[15px] text-[#64748B]">
          Stay updated on your applications and credentials.
        </p>
      </div>

      <NotificationsList notifications={notifications} />
    </div>
  );
}
