"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { changeUserRole } from "@/app/(admin)/admin/users/actions";
import { roleLabel } from "@/lib/dashboard";

const ROLE_PILL: Record<string, { bg: string; color: string }> = {
  user: { bg: "#F1F5F9", color: "#475569" },
  admin: { bg: "#EEF2FF", color: "#3B5BDB" },
  super_admin: { bg: "rgba(124,58,237,0.1)", color: "#7C3AED" },
};

type Role = "user" | "admin" | "super_admin";

export function RoleManagementCard({
  userId,
  fullName,
  currentRole,
  isOwnProfile,
}: {
  userId: string;
  fullName: string;
  currentRole: Role;
  isOwnProfile: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingRole, setPendingRole] = useState<Role | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rolePill = ROLE_PILL[currentRole];

  function openConfirm(role: Role) {
    setError(null);
    setPendingRole(role);
  }

  function closeConfirm() {
    setPendingRole(null);
    setError(null);
  }

  function handleConfirm() {
    if (!pendingRole) return;
    startTransition(async () => {
      const result = await changeUserRole(userId, pendingRole);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeConfirm();
      router.refresh();
    });
  }

  const ROLE_RANK: Record<Role, number> = { user: 0, admin: 1, super_admin: 2 };
  const isDemotion = pendingRole !== null && ROLE_RANK[pendingRole] < ROLE_RANK[currentRole];

  return (
    <div id="role-management" className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
      <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
        <h2 className="text-[15px] font-bold text-[#1E293B]">Role Management</h2>
      </div>

      <div className="p-5">
        <p className="text-[13px] text-[#64748B]">Current Role:</p>
        {rolePill && (
          <span
            className="mt-1.5 inline-block rounded-badge px-2.5 py-1 text-[12px] font-bold"
            style={{ backgroundColor: rolePill.bg, color: rolePill.color }}
          >
            {roleLabel(currentRole)}
          </span>
        )}

        {isOwnProfile ? (
          <p className="mt-3 text-[13px] italic text-[#94A3B8]">You cannot change your own role.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {currentRole === "user" && (
              <button
                type="button"
                onClick={() => openConfirm("admin")}
                className="h-10 w-full rounded-[8px] border-[1.5px] border-[#3B5BDB] text-[13px] font-semibold text-[#3B5BDB] transition-colors duration-150 hover:bg-[#EEF2FF]"
              >
                Promote to Admin
              </button>
            )}

            {currentRole === "admin" && (
              <>
                <button
                  type="button"
                  onClick={() => openConfirm("user")}
                  className="h-10 w-full rounded-[8px] border-[1.5px] border-[#EF4444] text-[13px] font-semibold text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2]"
                >
                  Demote to User
                </button>
                <button
                  type="button"
                  onClick={() => openConfirm("super_admin")}
                  className="h-10 w-full rounded-[8px] border-[1.5px] border-[#7C3AED] text-[13px] font-semibold text-[#7C3AED] transition-colors duration-150 hover:bg-[rgba(124,58,237,0.05)]"
                >
                  Promote to Super Admin
                </button>
              </>
            )}

            {currentRole === "super_admin" && (
              <>
                <p className="text-[13px] text-[#94A3B8]">Already at highest role level</p>
                <button
                  type="button"
                  onClick={() => openConfirm("admin")}
                  className="h-10 w-full rounded-[8px] border-[1.5px] border-[#EF4444] text-[13px] font-semibold text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2]"
                >
                  Demote to Admin
                </button>
                <button
                  type="button"
                  onClick={() => openConfirm("user")}
                  className="h-10 w-full rounded-[8px] border-[1.5px] border-[#EF4444] text-[13px] font-semibold text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2]"
                >
                  Demote to User
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {pendingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8">
            <h2 className="text-[20px] font-bold text-[#1E293B]">Change User Role</h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#64748B]">
              You are about to change {fullName}&apos;s role from {roleLabel(currentRole)} to{" "}
              {roleLabel(pendingRole)}. This will affect their access to the admin panel immediately.
            </p>

            {isDemotion && (
              <p className="mt-3 text-[13px] font-medium text-[#EF4444]">
                This user will lose access to the admin panel immediately.
              </p>
            )}

            {error && <p className="mt-3 text-[13px] text-[#EF4444]">{error}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeConfirm}
                className="rounded-[8px] border border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirm}
                className="rounded-[8px] px-5 py-2.5 text-[14px] font-bold text-white disabled:opacity-60"
                style={{ backgroundColor: isDemotion ? "#EF4444" : "#3B5BDB" }}
              >
                Confirm Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
