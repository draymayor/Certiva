"use client";

import { useState } from "react";

export function DangerZoneSection() {
  const [toast, setToast] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const handleExportRequest = () => {
    showToast("Data export requested. We will email you a download link within 24 hours.");
  };

  const handleDeleteConfirm = () => {
    // TODO: implement full account deletion with credential revocation
    setModalOpen(false);
    setConfirmText("");
    showToast("Account deletion requested. Our team will process this within 24 hours.");
  };

  return (
    <>
      <div
        className="overflow-hidden rounded-card border bg-white"
        style={{ borderColor: "#FEE2E2" }}
      >
        <div className="border-b px-7 py-6" style={{ borderColor: "#FEE2E2" }}>
          <h2 className="text-lg font-bold text-status-rejected">Danger Zone</h2>
          <p className="mt-0.5 text-[13px] text-[#94A3B8]">
            Irreversible actions that affect your account permanently.
          </p>
        </div>

        <div className="flex flex-col px-7">
          <div
            className="flex flex-col gap-4 border-b py-5 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "#FEE2E2" }}
          >
            <div className="flex-1">
              <p className="text-[15px] font-semibold text-heading">Export My Data</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">
                Download a copy of all data Certiva holds about you.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportRequest}
              className="w-fit rounded-input border-[1.5px] border-border bg-white px-4 py-2 text-[13px] font-medium text-body transition-colors duration-150 hover:border-primary hover:text-primary"
            >
              Request Export →
            </button>
          </div>

          <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <p className="text-[15px] font-semibold text-status-rejected">Delete Account</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">
                Permanently delete your account and revoke all active credentials. This cannot
                be undone.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="w-fit rounded-input border-[1.5px] bg-white px-4 py-2 text-[13px] font-medium text-status-rejected transition-colors duration-150 hover:bg-[#FEF2F2]"
              style={{ borderColor: "#EF4444" }}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[440px] rounded-card bg-white p-8 shadow-strong">
            <h3 className="text-xl font-bold text-heading">Delete your account?</h3>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#64748B]">
              This will permanently delete your Certiva account and revoke all active
              credentials. Your credential listings will be removed from the public registry.
            </p>
            <p className="mt-3 text-sm font-medium text-status-rejected">
              This action cannot be undone.
            </p>

            <div className="mt-5">
              <label className="mb-1.5 block text-[13px] font-medium text-body">
                Type DELETE to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="h-12 w-full rounded-input border-[1.5px] border-border bg-white px-3.5 text-[15px] text-heading outline-none transition-all duration-150 focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setConfirmText("");
                }}
                className="rounded-input border-[1.5px] border-border bg-white px-5 py-2.5 text-sm font-medium text-body transition-colors duration-150 hover:bg-section-alt"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={confirmText !== "DELETE"}
                className="rounded-input bg-status-rejected px-5 py-2.5 text-sm font-medium text-white transition-opacity duration-150 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-button bg-heading px-5 py-3 text-sm font-medium text-white shadow-strong">
          {toast}
        </div>
      )}
    </>
  );
}
