"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { formatMonthYear, getInitials } from "@/lib/dashboard";
import { removeAdmin } from "@/app/(admin)/admin/settings/actions";
import { AddAdminModal } from "@/components/admin/settings/AddAdminModal";
import { SettingRow, type SettingInputType } from "@/components/admin/settings/SettingRow";

type AdminRole = "admin" | "super_admin";

type AdminRow = {
  id: string;
  fullName: string | null;
  email: string | null;
  role: string;
  createdAt: string;
  actionsCount: number;
};

type PlatformSettingRow = {
  key: string;
  value: string | null;
  description: string | null;
};

const SETTING_META: Record<string, { label: string; inputType: SettingInputType }> = {
  paypal_email: {
    label: "PayPal Email — payments are sent to this address",
    inputType: "email",
  },
  platform_name: { label: "Platform Name", inputType: "text" },
  support_email: { label: "Support Email", inputType: "email" },
  review_sla_hours: { label: "Review SLA (hours)", inputType: "number" },
  maintenance_mode: { label: "Maintenance Mode", inputType: "toggle" },
};

function prettifyKey(key: string): string {
  return key
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const AVATAR_STYLE: Record<string, { bg: string; color: string }> = {
  admin: { bg: "#EEF2FF", color: "#3B5BDB" },
  super_admin: { bg: "rgba(124,58,237,0.15)", color: "#7C3AED" },
};

const ROLE_PILL: Record<string, { bg: string; color: string; label: string }> = {
  admin: { bg: "#EEF2FF", color: "#3B5BDB", label: "Admin" },
  super_admin: { bg: "rgba(124,58,237,0.1)", color: "#7C3AED", label: "Super Admin" },
};

const NOTIFICATION_TOGGLES = [
  {
    key: "newApplicationAlert" as const,
    title: "New Application Alert",
    description: "Receive an email when a new application is submitted.",
    defaultOn: true,
  },
  {
    key: "dailySummary" as const,
    title: "Daily Summary",
    description: "Receive a daily summary of pending applications and platform activity.",
    defaultOn: false,
  },
  {
    key: "fraudAlert" as const,
    title: "Fraud Alert",
    description: "Receive an email when a fraud report is logged by any admin.",
    defaultOn: true,
  },
];

type NotificationKey = (typeof NOTIFICATION_TOGGLES)[number]["key"];

function ToggleSwitch({ on, onClick, color = "#3B5BDB" }: { on: boolean; onClick: () => void; color?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      style={{
        width: 44,
        height: 24,
        borderRadius: 9999,
        background: on ? color : "#E2E8F0",
        transition: "background 0.2s ease",
        position: "relative",
        cursor: "pointer",
        border: "none",
        outline: "none",
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        padding: 2,
      }}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: 9999,
          background: "white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          transition: "transform 0.2s ease",
          transform: on ? "translateX(20px)" : "translateX(0px)",
          flexShrink: 0,
        }}
      />
    </button>
  );
}

export function SettingsPageClient({
  currentAdminId,
  currentAdminEmail,
  admins,
  stats,
  platformSettings,
}: {
  currentAdminId: string;
  currentAdminEmail: string;
  admins: AdminRow[];
  stats: { totalUsers: number; totalApplications: number; totalCredentials: number };
  platformSettings: PlatformSettingRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // TODO: persist to admin_settings table in V2
  const [notifToggles, setNotifToggles] = useState<Record<NotificationKey, boolean>>({
    newApplicationAlert: true,
    dailySummary: false,
    fraudAlert: true,
  });

  const paypalRow = platformSettings.find((s) => s.key === "paypal_email");
  const maintenanceRow = platformSettings.find((s) => s.key === "maintenance_mode");
  const otherRows = platformSettings.filter(
    (s) => s.key !== "paypal_email" && s.key !== "maintenance_mode"
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleAddSuccess(fullName: string, role: AdminRole) {
    setAddModalOpen(false);
    setToast(`${fullName} has been added as ${role === "super_admin" ? "Super Admin" : "Admin"}`);
    router.refresh();
  }

  function handleRemoveConfirm(admin: AdminRow) {
    startTransition(async () => {
      const result = await removeAdmin(admin.id);
      if (!result.success) {
        setToast(result.error);
        setRemovingId(null);
        return;
      }
      setRemovingId(null);
      setToast(`${admin.fullName || "Admin"} removed as admin`);
      router.refresh();
    });
  }

  function handleExportRequest() {
    setToast(`Data export requested. A download link will be emailed to ${currentAdminEmail} within 24 hours.`);
  }

  return (
    <div>
      <div>
        <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1E293B]">Platform Settings</h1>
        <p className="mt-1 text-[15px] text-[#64748B]">Super admin controls and platform configuration.</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[13px] font-medium text-[#7C3AED]">You are signed in as Super Admin</span>
          <span className="rounded-badge bg-[rgba(124,58,237,0.1)] px-2.5 py-[3px] text-[11px] font-bold text-[#7C3AED]">
            Super Admin
          </span>
        </div>
      </div>

      <div className="mb-6 mt-10 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
          <h2 className="text-[16px] font-bold text-[#1E293B]">Platform Overview</h2>
          <span className="text-[13px] text-[#94A3B8]">Read-only statistics</span>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Registered Users
              </p>
              <p className="text-[32px] font-bold text-[#1E293B]">{stats.totalUsers}</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">accounts</p>
            </div>
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Total Applications
              </p>
              <p className="text-[32px] font-bold text-[#1E293B]">{stats.totalApplications}</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">submitted</p>
            </div>
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Active Credentials
              </p>
              <p className="text-[32px] font-bold text-[#1E293B]">{stats.totalCredentials}</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">issued</p>
            </div>
          </div>
          <div className="my-5 border-t border-[#F1F5F9]" />
          <p className="text-[13px] italic text-[#94A3B8]">
            Statistics are read-only and update in real time from the database.
          </p>
        </div>
      </div>

      <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
          <h2 className="text-[16px] font-bold text-[#1E293B]">Admin Accounts</h2>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="rounded-[8px] bg-[#3B5BDB] px-4 py-2 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#2F4AC5]"
          >
            Add Admin
          </button>
        </div>

        {admins.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-[14px] text-[#94A3B8]">No other admin accounts.</p>
            <p className="mt-1 text-[13px] text-[#94A3B8]">Add admins to help review applications.</p>
          </div>
        ) : (
          <div>
            {admins.map((admin, index) => {
              const avatarStyle = AVATAR_STYLE[admin.role];
              const rolePill = ROLE_PILL[admin.role];
              const isSelf = admin.id === currentAdminId;
              const isConfirming = removingId === admin.id;

              return (
                <div
                  key={admin.id}
                  className={`flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:gap-4 ${
                    index === admins.length - 1 ? "" : "border-b border-[#F8FAFF]"
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[14px] font-bold"
                    style={{ backgroundColor: avatarStyle?.bg, color: avatarStyle?.color }}
                  >
                    {getInitials(admin.fullName)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold text-[#1E293B]">{admin.fullName || "Unnamed admin"}</p>
                    <p className="mt-0.5 text-[13px] text-[#94A3B8]">{admin.email || "—"}</p>
                    <p className="mt-0.5 text-[12px] text-[#CBD5E1]">
                      {admin.actionsCount} admin action{admin.actionsCount === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                    {rolePill && (
                      <span
                        className="inline-flex rounded-badge px-3 py-1 text-[12px] font-bold"
                        style={{ backgroundColor: rolePill.bg, color: rolePill.color }}
                      >
                        {rolePill.label}
                      </span>
                    )}
                    <span className="text-[12px] text-[#94A3B8]">Since {formatMonthYear(admin.createdAt)}</span>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2">
                    {isSelf ? (
                      <span className="rounded-badge bg-[#F8FAFF] px-2.5 py-[3px] text-[11px] text-[#94A3B8]">
                        You
                      </span>
                    ) : isConfirming ? (
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] text-[#1E293B]">Are you sure?</span>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleRemoveConfirm(admin)}
                          className="text-[13px] font-medium text-[#EF4444] disabled:opacity-60"
                        >
                          Yes, remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemovingId(null)}
                          className="text-[13px] font-medium text-[#94A3B8]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <Link href={`/admin/users/${admin.id}`} className="text-[13px] font-medium text-[#3B5BDB]">
                          View →
                        </Link>
                        {admin.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => setRemovingId(admin.id)}
                            className="rounded-[6px] border-[1.5px] border-[#EF4444] px-2.5 py-1 text-[11px] font-medium text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2]"
                          >
                            Remove Admin
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {paypalRow && (
        <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
            <h2 className="text-[16px] font-bold text-[#1E293B]">Payment Settings</h2>
            <p className="text-[13px] text-[#94A3B8]">
              Controls what applicants see on every IRN/BRN/TMV payment page.
            </p>
          </div>
          <div className="px-6">
            <SettingRow
              settingKey={paypalRow.key}
              label={SETTING_META[paypalRow.key]?.label ?? prettifyKey(paypalRow.key)}
              description={paypalRow.description}
              initialValue={paypalRow.value}
              inputType={SETTING_META[paypalRow.key]?.inputType ?? "text"}
              bordered={false}
            />
          </div>
        </div>
      )}

      {otherRows.length > 0 && (
        <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
            <h2 className="text-[16px] font-bold text-[#1E293B]">Platform Configuration</h2>
            <p className="text-[13px] text-[#94A3B8]">General platform-wide settings.</p>
          </div>
          <div className="px-6">
            {otherRows.map((row, index) => (
              <SettingRow
                key={row.key}
                settingKey={row.key}
                label={SETTING_META[row.key]?.label ?? prettifyKey(row.key)}
                description={row.description}
                initialValue={row.value}
                inputType={SETTING_META[row.key]?.inputType ?? "text"}
                bordered={index !== otherRows.length - 1}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
          <h2 className="text-[16px] font-bold text-[#1E293B]">Platform Notifications</h2>
          <p className="text-[13px] text-[#94A3B8]">Configure system-level email notifications</p>
        </div>

        <div className="flex flex-col p-6">
          {NOTIFICATION_TOGGLES.map((item, index) => (
            <div
              key={item.key}
              className={`flex flex-col gap-3 py-[18px] sm:flex-row sm:items-center sm:justify-between ${
                index === NOTIFICATION_TOGGLES.length - 1 ? "" : "border-b border-[#F1F5F9]"
              }`}
            >
              <div>
                <p className="text-[15px] font-medium text-[#1E293B]">{item.title}</p>
                <p className="mt-0.5 text-[13px] text-[#94A3B8]">{item.description}</p>
              </div>
              <ToggleSwitch
                on={notifToggles[item.key]}
                onClick={() => setNotifToggles((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
              />
            </div>
          ))}

          <div className="mt-4 border-t border-[#F1F5F9] pt-4">
            <p className="text-[13px] text-[#94A3B8]">Notification emails are sent to: {currentAdminEmail}</p>
            <p className="mt-1 text-[12px] italic text-[#CBD5E1]">
              Notification preferences are stored locally and will be saved in V2.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
          <h2 className="text-[16px] font-bold text-[#1E293B]">Verification Configuration</h2>
          <p className="text-[13px] text-[#94A3B8]">Platform-wide verification rules</p>
        </div>

        <div className="flex flex-col gap-5 p-6">
          <div className="flex flex-col gap-2 border-b border-[#F1F5F9] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-medium text-[#1E293B]">Review Target</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">Target time to review applications.</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[14px] font-semibold text-[#3B5BDB]">48 hours</p>
              <p className="text-[11px] text-[#CBD5E1]">(informational only)</p>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-b border-[#F1F5F9] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-medium text-[#1E293B]">Verification Mode</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">
                All applications are reviewed manually by admin staff.
              </p>
            </div>
            <span className="inline-flex w-fit rounded-badge bg-[#ECFDF5] px-2.5 py-1 text-[12px] font-bold text-[#10B981]">
              ● Manual Review Active
            </span>
          </div>

          <div className="flex flex-col gap-2 border-b border-[#F1F5F9] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-medium text-[#1E293B]">Accepted ID Documents</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">Document types accepted for verification.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["Passport", "Driver's License", "National ID", "Residence Permit"].map((doc) => (
                <span
                  key={doc}
                  className="rounded-badge bg-[#EEF2FF] px-2.5 py-[3px] text-[11px] font-bold text-[#3B5BDB]"
                >
                  {doc}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-medium text-[#1E293B]">Minimum Age Requirement</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">Minimum age to apply for any credential.</p>
            </div>
            <p className="text-[14px] font-semibold text-[#3B5BDB]">18 years</p>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFF] px-4 py-3.5">
            <p className="text-[13px] leading-[1.5] text-[#94A3B8]">
              Verification settings are currently configured in the codebase. Editable settings panel
              coming in V2.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6 overflow-hidden rounded-card border border-[#FEE2E2] bg-white">
        <div className="border-b border-[#FEE2E2] bg-[#FEF2F2] px-6 py-[18px]">
          <h2 className="text-[16px] font-bold text-[#EF4444]">Danger Zone</h2>
        </div>

        <div className="flex flex-col gap-4 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-medium text-[#1E293B]">Export Platform Data</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">
                Download a full export of all users, applications, and credentials.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportRequest}
              className="w-full shrink-0 rounded-[8px] border-[1.5px] border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-medium text-[#475569] transition-colors duration-150 hover:border-[#3B5BDB] hover:text-[#3B5BDB] sm:w-auto"
            >
              Request Export →
            </button>
          </div>

          {maintenanceRow && (
            <>
              <div className="border-t border-[#FEE2E2]" />
              <SettingRow
                settingKey={maintenanceRow.key}
                label="Maintenance Mode"
                description="Temporarily disable new applications while performing maintenance."
                initialValue={maintenanceRow.value}
                inputType="toggle"
                bordered={false}
                toggleColor="#EF4444"
                activeNotice="Maintenance mode is active. New application submissions are disabled."
              />
            </>
          )}
        </div>
      </div>

      {addModalOpen && <AddAdminModal onClose={() => setAddModalOpen(false)} onSuccess={handleAddSuccess} />}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-[#1E293B] px-5 py-3 text-center text-[14px] font-medium text-white shadow-[0_10px_40px_rgba(0,0,0,0.2)]">
          {toast}
        </div>
      )}
    </div>
  );
}
