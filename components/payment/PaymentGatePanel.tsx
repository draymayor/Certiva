"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, CreditCard } from "lucide-react";

const CARD_UNAVAILABLE_MESSAGE = "Card payment isn't available yet — use PayPal below.";

function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can fail silently — the email is still shown on screen to copy by hand.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy PayPal email"
      className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFF]"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  );
}

function ConfirmPaymentSentModal({
  colorHex,
  submitting,
  error,
  onCancel,
  onConfirm,
}: {
  colorHex: string;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-payment-heading"
        className="w-full max-w-[440px] rounded-[16px] border border-[#E2E8F0] bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-payment-heading" className="text-[18px] font-bold text-[#1E293B]">
          Confirm Payment Sent
        </h2>
        <p className="mt-3 text-[14px] leading-[1.6] text-[#64748B]">
          Have you already sent this payment via PayPal, including your reference code in the
          payment note? We&apos;ll notify our team to verify it and follow up by email.
        </p>

        {error && <p className="mt-3 text-[13px] text-[#EF4444]">{error}</p>}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-[10px] border-[1.5px] border-[#E5E7EB] px-4 py-2.5 text-[14px] font-medium text-[#334155] hover:bg-[#F9FAFB] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            style={{ backgroundColor: colorHex }}
            className="rounded-[10px] px-5 py-2.5 text-[14px] font-semibold text-white disabled:opacity-60"
          >
            {submitting ? "Confirming…" : "Yes, I've Paid"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PaymentGatePanel({
  applicationId,
  amount,
  ctaLabel,
  colorHex,
  colorBg,
  paypalEmail,
  paypalEnabled,
  referenceCode,
  initiallyClaimed,
}: {
  applicationId: string;
  amount: number;
  ctaLabel: string;
  colorHex: string;
  colorBg: string;
  paypalEmail: string | null;
  paypalEnabled: boolean;
  referenceCode: string;
  initiallyClaimed: boolean;
}) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(initiallyClaimed);
  const [claimError, setClaimError] = useState<string | null>(null);

  async function handleConfirmPayment() {
    setClaiming(true);
    setClaimError(null);

    const response = await fetch(`/api/applications/${applicationId}/claim-payment`, {
      method: "POST",
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setClaimError(body?.error ?? "That didn't go through. Try again in a moment.");
      setClaiming(false);
      return;
    }

    setClaiming(false);
    setShowConfirm(false);
    setClaimed(true);
    router.refresh();
  }

  return (
    <div className="p-8">
      {claimed ? (
        <div
          className="flex flex-col items-center gap-3 rounded-[16px] border px-6 py-8 text-center"
          style={{ borderColor: "#A7F3D0", backgroundColor: "#ECFDF5" }}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#10B981] text-white">
            <Check className="size-6" />
          </span>
          <p className="text-[16px] font-bold text-[#065F46]">Payment reported — pending verification</p>
          <p className="max-w-[420px] text-[14px] leading-[1.6] text-[#065F46]">
            We&apos;ve notified our team to verify your payment in PayPal. This page will unlock your
            application automatically as soon as it&apos;s confirmed — usually within a few hours.
            We&apos;ll also email you.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-[16px] border border-[#E2E8F0]">
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <span className="flex items-center gap-2 text-[14px] font-semibold text-[#334155]">
                <CreditCard className="size-4" />
                Card
              </span>
              <p className="mt-2 rounded-[8px] border border-[#FEE2E2] bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#991B1B]">
                {CARD_UNAVAILABLE_MESSAGE}
              </p>
            </div>

            <div className="p-5" style={{ backgroundColor: colorBg }}>
              <p className="text-[14px] font-semibold" style={{ color: colorHex }}>
                Pay via PayPal
              </p>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#475569]">
                Send <strong>${amount}</strong> to the PayPal email below and include your
                reference code, <span className="font-mono font-semibold text-[#1E293B]">{referenceCode}</span>,
                in the payment note. Then confirm below once it&apos;s sent.
              </p>

              {paypalEnabled && paypalEmail ? (
                <div className="mt-3 flex items-center gap-2 rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-2.5">
                  <span className="flex-1 truncate font-mono text-[14px] text-[#1E293B]">
                    {paypalEmail}
                  </span>
                  <CopyEmailButton email={paypalEmail} />
                </div>
              ) : (
                <p className="mt-3 rounded-[8px] border border-[#FEE2E2] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#991B1B]">
                  PayPal payment isn&apos;t available right now — check back soon or{" "}
                  <a href="/contact" className="underline">
                    contact support
                  </a>
                  .
                </p>
              )}

              {claimError && <p className="mt-3 text-[13px] text-[#EF4444]">{claimError}</p>}

              <button
                type="button"
                disabled={!paypalEnabled || !paypalEmail}
                onClick={() => setShowConfirm(true)}
                style={{ backgroundColor: colorHex }}
                className="mt-4 flex h-14 w-full items-center justify-center rounded-[12px] text-base font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {ctaLabel}
              </button>
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-[#94A3B8]">
            By starting, you agree to our{" "}
            <a href="/terms" style={{ color: colorHex }}>
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" style={{ color: colorHex }}>
              Privacy Policy
            </a>
            . Payments are non-refundable.
          </p>
        </>
      )}

      {showConfirm && (
        <ConfirmPaymentSentModal
          colorHex={colorHex}
          submitting={claiming}
          error={claimError}
          onCancel={() => setShowConfirm(false)}
          onConfirm={handleConfirmPayment}
        />
      )}
    </div>
  );
}
