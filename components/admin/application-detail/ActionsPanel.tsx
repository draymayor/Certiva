"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  markApplicationPaid,
  startApplicationReview,
  requestMoreInfo,
  rejectApplication,
  approveApplication,
  saveAdminNotes,
} from "@/app/(admin)/admin/applications/[id]/actions";

const STATUS_PILL: Record<string, { bg: string; color: string; label: string }> = {
  pending: { bg: "#EEF2FF", color: "#3B5BDB", label: "● Pending" },
  in_review: { bg: "#DBEAFE", color: "#1D4ED8", label: "● In Review" },
  more_info_required: { bg: "#FEF3C7", color: "#D97706", label: "● More Info Needed" },
  approved: { bg: "#ECFDF5", color: "#10B981", label: "● Approved" },
  rejected: { bg: "#FEF2F2", color: "#EF4444", label: "● Rejected" },
};

const TYPE_BADGE: Record<string, { bg: string; color: string }> = {
  irn: { bg: "#EEF2FF", color: "#3B5BDB" },
  brn: { bg: "#ECFDF5", color: "#10B981" },
  tmv: { bg: "#FEF3C7", color: "#F59E0B" },
};

type CredentialToIssue = { type: "irn" | "brn" | "tmv"; label: string };
type IssuedCredential = { id: string; type: string; credential_number: string };

export function ActionsPanel({
  applicationId,
  status,
  paymentStatus,
  paymentAmount,
  paymentClaimedAt,
  isSuperAdmin,
  adminNotes,
  credentialsToIssue,
  issuedCredentials,
}: {
  applicationId: string;
  status: string;
  paymentStatus: string;
  paymentAmount: number | null;
  paymentClaimedAt: string | null;
  isSuperAdmin: boolean;
  adminNotes: string | null;
  credentialsToIssue: CredentialToIssue[];
  issuedCredentials: IssuedCredential[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [showMoreInfoForm, setShowMoreInfoForm] = useState(false);
  const [moreInfoText, setMoreInfoText] = useState("");
  const [moreInfoError, setMoreInfoError] = useState<string | null>(null);

  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectText, setRejectText] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  const [showApprovalModal, setShowApprovalModal] = useState(false);

  const [notesText, setNotesText] = useState(adminNotes ?? "");
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const statusPill = STATUS_PILL[status];

  function handleMarkPaid() {
    startTransition(async () => {
      await markApplicationPaid(applicationId);
      router.refresh();
    });
  }

  function handleStartReview() {
    startTransition(async () => {
      await startApplicationReview(applicationId);
      router.refresh();
    });
  }

  function handleSendMoreInfo() {
    if (moreInfoText.trim().length < 20) {
      setMoreInfoError("Please provide at least 20 characters.");
      return;
    }
    setMoreInfoError(null);
    startTransition(async () => {
      const result = await requestMoreInfo(applicationId, moreInfoText);
      if (!result.success) {
        setMoreInfoError(result.error);
        return;
      }
      setShowMoreInfoForm(false);
      router.refresh();
    });
  }

  function handleConfirmReject() {
    if (rejectText.trim().length < 20) {
      setRejectError("Please provide at least 20 characters.");
      return;
    }
    setRejectError(null);
    startTransition(async () => {
      const result = await rejectApplication(applicationId, rejectText);
      if (!result.success) {
        setRejectError(result.error);
        return;
      }
      setShowRejectForm(false);
      router.refresh();
    });
  }

  function handleConfirmApprove() {
    startTransition(async () => {
      await approveApplication(applicationId);
      setShowApprovalModal(false);
      router.refresh();
    });
  }

  function handleSaveNotes() {
    setNotesSaving(true);
    setNotesSaved(false);
    startTransition(async () => {
      const result = await saveAdminNotes(applicationId, notesText);
      setNotesSaving(false);
      if (result.success) {
        setNotesSaved(true);
        setTimeout(() => setNotesSaved(false), 2000);
      }
    });
  }

  const canStartReview = status === "pending";
  const canApproveOrDecide = status === "pending" || status === "in_review";
  const canReject = status === "pending" || status === "in_review" || status === "more_info_required";

  return (
    <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
        <h2 className="text-[15px] font-bold text-[#1E293B]">Application Actions</h2>
        {statusPill && (
          <span
            className="rounded-badge px-3 py-[5px] text-[12px] font-semibold"
            style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
          >
            {statusPill.label}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 p-5">
        {paymentStatus === "paid" ? (
          <div className="rounded-[10px] border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3">
            <p className="text-[14px] font-bold text-[#059669]">✓ Payment Confirmed</p>
            {paymentAmount != null && (
              <p className="mt-1 text-[13px] font-semibold text-[#065F46]">
                ${Number(paymentAmount).toFixed(2)}
              </p>
            )}
            <p className="mt-0.5 text-[12px] text-[#065F46]">Paid via PayPal</p>
          </div>
        ) : (
          <div className="rounded-[10px] border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3">
            <p className="text-[14px] font-bold text-[#EF4444]">✗ Payment Pending</p>
            {paymentClaimedAt && (
              <p className="mt-1 text-[12px] leading-[1.5] text-[#991B1B]">
                Applicant reported sending payment. Verify it in PayPal before confirming.
              </p>
            )}
            {isSuperAdmin && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleMarkPaid}
                className="mt-3 h-9 rounded-[8px] border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#64748B] transition-colors duration-150 hover:bg-[#F8FAFF] disabled:opacity-60"
              >
                Mark as Paid (Manual Override)
              </button>
            )}
          </div>
        )}

        {canStartReview && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleStartReview}
            className="h-11 w-full rounded-[10px] bg-[#3B5BDB] text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#2F4AC5] disabled:opacity-60"
          >
            Start Review
          </button>
        )}

        {status === "approved" ? (
          <div className="rounded-[12px] border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-4">
            <p className="text-[14px] font-bold text-[#059669]">✓ Credential Issued</p>
            <div className="mt-2 flex flex-col gap-1.5">
              {issuedCredentials.map((c) => (
                <div key={c.credential_number} className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-[6px] px-2 py-[2px] text-[11px] font-bold"
                      style={{
                        backgroundColor: TYPE_BADGE[c.type]?.bg,
                        color: TYPE_BADGE[c.type]?.color,
                      }}
                    >
                      {c.type.toUpperCase()}
                    </span>
                    <span className="font-mono text-[13px] text-[#065F46]">
                      {c.credential_number}
                    </span>
                  </div>
                  <a
                    href={`/api/certificate/${c.id}`}
                    download={`certiva-${c.type.toUpperCase()}-${c.credential_number}.pdf`}
                    className="text-[13px] font-medium text-[#3B5BDB]"
                  >
                    Download Certificate →
                  </a>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {canApproveOrDecide && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowApprovalModal(true)}
                className="h-12 w-full rounded-[10px] bg-[#10B981] text-[14px] font-bold text-white shadow-[0_4px_12px_rgba(16,185,129,0.25)] transition-colors duration-150 hover:bg-[#059669] disabled:opacity-60"
              >
                Approve &amp; Issue Credential →
              </button>
            )}

            {canApproveOrDecide && !showMoreInfoForm && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowMoreInfoForm(true)}
                className="h-11 w-full rounded-[10px] border-[1.5px] border-[#F59E0B] text-[14px] font-semibold text-[#D97706] transition-colors duration-150 hover:bg-[#FEF3C7] disabled:opacity-60"
              >
                Request More Information
              </button>
            )}

            {showMoreInfoForm && (
              <div className="flex flex-col gap-2">
                <textarea
                  rows={4}
                  value={moreInfoText}
                  onChange={(e) => setMoreInfoText(e.target.value)}
                  placeholder="Explain what additional documents or information are required..."
                  className="w-full resize-y rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
                />
                {moreInfoError && <p className="text-[13px] text-[#EF4444]">{moreInfoError}</p>}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleSendMoreInfo}
                    className="rounded-[8px] bg-[#F59E0B] px-5 py-2.5 text-[14px] font-bold text-[#1E293B] disabled:opacity-60"
                  >
                    Send Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreInfoForm(false);
                      setMoreInfoError(null);
                      setMoreInfoText("");
                    }}
                    className="text-[13px] text-[#64748B]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {canReject && !showRejectForm && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowRejectForm(true)}
                className="h-11 w-full rounded-[10px] border-[1.5px] border-[#EF4444] text-[14px] font-semibold text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2] disabled:opacity-60"
              >
                Reject Application
              </button>
            )}

            {showRejectForm && (
              <div className="flex flex-col gap-2">
                <textarea
                  rows={4}
                  value={rejectText}
                  onChange={(e) => setRejectText(e.target.value)}
                  placeholder="Explain the reason for rejection. This will be shown to the applicant."
                  className="w-full resize-y rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
                />
                {rejectError && <p className="text-[13px] text-[#EF4444]">{rejectError}</p>}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleConfirmReject}
                    className="rounded-[8px] bg-[#EF4444] px-5 py-2.5 text-[14px] font-bold text-white disabled:opacity-60"
                  >
                    Confirm Rejection
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRejectForm(false);
                      setRejectError(null);
                      setRejectText("");
                    }}
                    className="text-[13px] text-[#64748B]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-1 border-t border-[#F1F5F9] pt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
            Internal Notes
          </p>
          <p className="mb-2.5 text-[11px] text-[#CBD5E1]">Not visible to the applicant</p>
          <textarea
            rows={4}
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            placeholder="Add internal notes about this application..."
            className="w-full resize-y rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              disabled={notesSaving}
              onClick={handleSaveNotes}
              className="rounded-[8px] border-[1.5px] border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-medium text-[#475569] disabled:opacity-60"
            >
              {notesSaving ? "Saving..." : "Save Notes"}
            </button>
            {notesSaved && <span className="text-[13px] font-medium text-[#10B981]">Saved ✓</span>}
          </div>
        </div>
      </div>

      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8">
            <h2 className="text-[22px] font-bold text-[#1E293B]">Confirm Approval</h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#64748B]">
              You are about to approve this application and issue the following credential
              {credentialsToIssue.length > 1 ? "s" : ""}:
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {credentialsToIssue.map((c) => (
                <div
                  key={c.type}
                  className="flex items-center gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFF] px-3.5 py-2.5"
                >
                  <span
                    className="rounded-[6px] px-2 py-[2px] text-[11px] font-bold"
                    style={{
                      backgroundColor: TYPE_BADGE[c.type]?.bg,
                      color: TYPE_BADGE[c.type]?.color,
                    }}
                  >
                    {c.type.toUpperCase()}
                  </span>
                  <span className="text-[14px] font-medium text-[#1E293B]">{c.label}</span>
                  <span className="ml-auto text-[12px] text-[#10B981]">Will be issued</span>
                </div>
              ))}
            </div>

            {paymentStatus === "unpaid" && (
              <div className="mt-4 rounded-[10px] bg-[#FEF3C7] px-4 py-3">
                <p className="text-[13px] text-[#92400E]">
                  Payment has not been confirmed for this application. Are you sure you want to
                  approve?
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="rounded-[8px] border border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmApprove}
                className="rounded-[8px] bg-[#10B981] px-6 py-2.5 text-[14px] font-semibold text-white disabled:opacity-60"
              >
                Confirm &amp; Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
