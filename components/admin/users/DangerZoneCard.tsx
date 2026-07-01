"use client";

import { useState, useTransition } from "react";

import { flagAccount } from "@/app/(admin)/admin/users/actions";

export function DangerZoneCard({ userId, isOwnProfile }: { userId: string; isOwnProfile: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [flagged, setFlagged] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFlag() {
    setError(null);
    startTransition(async () => {
      const result = await flagAccount(userId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setFlagged(true);
    });
  }

  return (
    <div className="overflow-hidden rounded-card border border-[#FEE2E2] bg-white">
      <div className="border-b border-[#FEE2E2] bg-[#FEF2F2] px-5 py-[18px]">
        <h2 className="text-[15px] font-bold text-[#EF4444]">Danger Zone</h2>
      </div>

      <div className="flex flex-col gap-3 p-5">
        {isOwnProfile ? (
          <p className="text-[13px] italic text-[#94A3B8]">
            You cannot perform danger zone actions on your own account.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-medium text-[#1E293B]">Flag Account</p>
                <p className="mt-0.5 text-[12px] text-[#94A3B8]">Mark this account for review.</p>
              </div>
              {flagged ? (
                <span className="shrink-0 text-[12px] font-medium text-[#D97706]">Flagged ✓</span>
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleFlag}
                  className="shrink-0 rounded-[8px] border-[1.5px] border-[#F59E0B] px-3.5 py-1.5 text-[12px] font-medium text-[#D97706] transition-colors duration-150 hover:bg-[#FFFBEB] disabled:opacity-60"
                >
                  Flag →
                </button>
              )}
            </div>
            {error && <p className="text-[12px] text-[#EF4444]">{error}</p>}

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-medium text-[#1E293B]">Suspend Account</p>
                <p className="mt-0.5 text-[12px] text-[#94A3B8]">Temporarily disable this account.</p>
              </div>
              <span className="shrink-0 rounded-badge bg-[#F1F5F9] px-2.5 py-[3px] text-[11px] text-[#94A3B8]">
                Coming in V2
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
