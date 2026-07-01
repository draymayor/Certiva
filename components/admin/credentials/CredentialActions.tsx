"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { suspendCredential, reinstateCredential, revokeCredential } from "@/app/(admin)/admin/credentials/actions";

const TYPE_BADGE: Record<string, { bg: string; color: string }> = {
  irn: { bg: "#EEF2FF", color: "#3B5BDB" },
  brn: { bg: "#ECFDF5", color: "#10B981" },
  tmv: { bg: "#FEF3C7", color: "#F59E0B" },
};

type ModalKind = "suspend" | "reinstate" | "revoke" | null;

function CredentialInfoRow({
  type,
  credentialNumber,
  holderFullName,
}: {
  type: string;
  credentialNumber: string;
  holderFullName: string;
}) {
  const badge = TYPE_BADGE[type];
  return (
    <div className="mt-4 flex items-center gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFF] px-4 py-3">
      <span
        className="shrink-0 rounded-[6px] px-2 py-[2px] text-[11px] font-bold"
        style={{ backgroundColor: badge?.bg, color: badge?.color }}
      >
        {type.toUpperCase()}
      </span>
      <span className="truncate font-mono text-[13px] text-[#1E293B]">{credentialNumber}</span>
      <span className="ml-auto shrink-0 text-[13px] text-[#475569]">{holderFullName}</span>
    </div>
  );
}

export function CredentialActions({
  credentialId,
  type,
  credentialNumber,
  holderFullName,
  status,
  role,
  suspendedReason,
  compact,
}: {
  credentialId: string;
  type: string;
  credentialNumber: string;
  holderFullName: string;
  status: string;
  role: string | null;
  suspendedReason: string | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modal, setModal] = useState<ModalKind>(null);
  const [text, setText] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = role === "super_admin";

  function closeModal() {
    setModal(null);
    setText("");
    setConfirmText("");
    setError(null);
  }

  function handleSuspend() {
    if (text.trim().length < 10) {
      setError("Please provide at least 10 characters.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await suspendCredential(credentialId, text);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeModal();
      router.refresh();
    });
  }

  function handleReinstate() {
    setError(null);
    startTransition(async () => {
      const result = await reinstateCredential(credentialId, text);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeModal();
      router.refresh();
    });
  }

  function handleRevoke() {
    if (text.trim().length < 20) {
      setError("Please provide at least 20 characters.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await revokeCredential(credentialId, text);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeModal();
      router.refresh();
    });
  }

  const buttonSize = compact
    ? "rounded-[6px] px-2.5 py-1 text-[11px]"
    : "rounded-[6px] px-3 py-1.5 text-[12px]";

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        {status === "active" && (
          <>
            <button
              type="button"
              onClick={() => setModal("suspend")}
              className={`border-[1.5px] border-[#F59E0B] font-medium text-[#D97706] transition-colors duration-150 hover:bg-[#FEF3C7] ${buttonSize}`}
            >
              Suspend
            </button>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setModal("revoke")}
                className={`border-[1.5px] border-[#EF4444] font-medium text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2] ${buttonSize}`}
              >
                Revoke
              </button>
            )}
          </>
        )}

        {status === "suspended" && (
          <>
            <button
              type="button"
              onClick={() => setModal("reinstate")}
              className={`border-[1.5px] border-[#10B981] font-medium text-[#10B981] transition-colors duration-150 hover:bg-[#ECFDF5] ${buttonSize}`}
            >
              Reinstate
            </button>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setModal("revoke")}
                className={`border-[1.5px] border-[#EF4444] font-medium text-[#EF4444] transition-colors duration-150 hover:bg-[#FEF2F2] ${buttonSize}`}
              >
                Revoke
              </button>
            )}
          </>
        )}

        {status === "revoked" && <span className="text-[12px] text-[#94A3B8]">Revoked</span>}
        {status === "expired" && <span className="text-[12px] text-[#94A3B8]">Expired</span>}

        <a
          href={`/admin/credentials/${credentialId}`}
          className="ml-1 text-[12px] font-medium text-[#3B5BDB]"
        >
          View →
        </a>
      </div>

      {modal === "suspend" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8">
            <h2 className="text-[20px] font-bold text-[#1E293B]">Suspend Credential</h2>
            <div className="mt-4 rounded-[10px] bg-[#FEF3C7] px-4 py-3.5">
              <p className="text-[13px] leading-[1.5] text-[#92400E]">
                Suspending this credential will mark it as inactive in the public registry. The
                holder will be notified by email. You can reinstate it at any time.
              </p>
            </div>

            <CredentialInfoRow type={type} credentialNumber={credentialNumber} holderFullName={holderFullName} />

            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">
                Reason for suspension
              </label>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Provide a reason for suspending this credential..."
                className="w-full resize-y rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
              />
            </div>

            {error && <p className="mt-2 text-[13px] text-[#EF4444]">{error}</p>}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-[8px] border border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSuspend}
                className="rounded-[8px] bg-[#F59E0B] px-5 py-2.5 text-[14px] font-bold text-[#1E293B] disabled:opacity-60"
              >
                Suspend Credential
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === "reinstate" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8">
            <h2 className="text-[20px] font-bold text-[#1E293B]">Reinstate Credential</h2>
            <div className="mt-4 rounded-[10px] bg-[#ECFDF5] px-4 py-3.5">
              <p className="text-[13px] text-[#065F46]">
                Reinstating this credential will mark it as active again in the public registry.
                The holder will be notified by email.
              </p>
            </div>

            {suspendedReason && (
              <div className="mt-3">
                <p className="mb-1 text-[12px] text-[#94A3B8]">Previous suspension reason:</p>
                <p className="text-[13px] italic text-[#475569]">{suspendedReason}</p>
              </div>
            )}

            <CredentialInfoRow type={type} credentialNumber={credentialNumber} holderFullName={holderFullName} />

            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">
                Reinstatement notes (optional)
              </label>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add any notes about this reinstatement..."
                className="w-full resize-y rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
              />
            </div>

            {error && <p className="mt-2 text-[13px] text-[#EF4444]">{error}</p>}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-[8px] border border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleReinstate}
                className="rounded-[8px] bg-[#10B981] px-5 py-2.5 text-[14px] font-bold text-white disabled:opacity-60"
              >
                Reinstate Credential
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === "revoke" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8">
            <h2 className="text-[20px] font-bold text-[#EF4444]">Permanently Revoke Credential</h2>
            <div className="mt-4 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5">
              <p className="text-[13px] font-medium leading-[1.5] text-[#991B1B]">
                This action is permanent and cannot be undone. The credential will be permanently
                revoked and removed from the public registry. The holder will be notified.
              </p>
            </div>

            <CredentialInfoRow type={type} credentialNumber={credentialNumber} holderFullName={holderFullName} />

            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">
                Reason for permanent revocation
              </label>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="This action is irreversible. Provide a detailed reason..."
                className="w-full resize-y rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
              />
            </div>

            <div className="mt-3">
              <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">
                Type REVOKE to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="REVOKE"
                className="w-full rounded-[8px] border-[1.5px] border-[#E2E8F0] p-3 text-[14px] text-[#1E293B]"
              />
            </div>

            {error && <p className="mt-2 text-[13px] text-[#EF4444]">{error}</p>}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-[8px] border border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending || confirmText !== "REVOKE"}
                onClick={handleRevoke}
                className="rounded-[8px] bg-[#EF4444] px-5 py-2.5 text-[14px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Permanently Revoke
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
