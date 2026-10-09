"use client";

import { useState } from "react";
import Link from "next/link";

import { CREDENTIAL_TYPE_NAMES, formatMonthYear, type VerifyResult } from "@/lib/verify";

function Skeleton() {
  return (
    <div
      className="animate-fade-up rounded-2xl border border-border bg-surface-white p-8"
      style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
    >
      <div className="h-3 w-2/5 animate-verify-pulse rounded bg-[#F1F5F9]" />
      <div className="mt-4 h-5 w-[70%] animate-verify-pulse rounded bg-[#F1F5F9]" />
      <div className="mt-3 h-3 w-[55%] animate-verify-pulse rounded bg-[#F1F5F9]" />
      <div className="mt-3 h-3 w-[45%] animate-verify-pulse rounded bg-[#F1F5F9]" />
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
        {label}
      </p>
      <div className="mt-1 text-[15px] font-medium text-heading">{value}</div>
    </div>
  );
}

function PrivacyNote() {
  return (
    <div className="mt-6 flex items-start gap-2 border-t border-border pt-6">
      <span className="mt-0.5 text-[#94A3B8]">-</span>
      <p className="text-[13px] leading-[1.5] text-[#94A3B8]">
        Personal documents, contact details, and private information are never disclosed through
        this registry.
      </p>
    </div>
  );
}

export function VerifyResultCard({
  result,
  loading,
  searchedValue,
}: {
  result: VerifyResult | null;
  loading: boolean;
  searchedValue: string;
}) {
  const [copied, setCopied] = useState(false);

  if (loading) return <Skeleton />;
  if (!result) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!result.found) {
    return (
      <div
        className="animate-fade-up rounded-2xl border border-border bg-surface-white p-8"
        style={{ boxShadow: "0 4px 16px rgba(239,68,68,0.06)" }}
      >
        <span className="block text-center text-[40px] font-bold leading-none text-status-rejected">
          ✗
        </span>
        <h2 className="mt-3 text-center text-xl font-bold text-heading">Credential Not Found</h2>
        <p className="mt-3 text-center text-[15px] leading-[1.7] text-body">
          No credential matching <span className="font-mono font-bold text-heading">{searchedValue}</span>{" "}
          was found in the Certiva registry.
        </p>

        <div className="mt-5 rounded-xl bg-[#FEF2F2] px-5 py-4">
          <p className="text-[13px] font-semibold text-status-rejected">Common reasons:</p>
          <ul className="mt-2 flex flex-col gap-1 text-[13px] leading-[1.8] text-status-rejected">
            <li>- The credential number may contain a typo</li>
            <li>- Credential numbers are case-sensitive (use uppercase)</li>
            <li>- The credential may not yet be issued</li>
            <li>- Format must be: IRN-XXXX-XXXX-XXXX</li>
          </ul>
        </div>

        <Link
          href="/contact"
          className="mt-5 block text-center text-sm font-medium text-primary"
        >
          Think this is an error? Contact support →
        </Link>
      </div>
    );
  }

  const isSuspended = result.status === "suspended";
  const shadow = isSuspended
    ? "0 4px 16px rgba(245,158,11,0.08)"
    : "0 4px 16px rgba(16,185,129,0.08)";

  return (
    <div
      className="animate-fade-up rounded-2xl border border-border bg-surface-white p-8"
      style={{ boxShadow: shadow }}
    >
      <div className="flex items-center justify-between gap-3">
        {isSuspended ? (
          <span className="inline-flex rounded-badge bg-status-pending-bg px-3.5 py-1.5 text-[13px] font-semibold text-[#D97706]">
            ⊘ Suspended
          </span>
        ) : (
          <span className="inline-flex rounded-badge bg-status-verified-bg px-3.5 py-1.5 text-[13px] font-semibold text-status-verified">
            ✓ Verified &amp; Active
          </span>
        )}
        <span className="inline-flex rounded-badge bg-primary-light px-3.5 py-1.5 text-[13px] font-semibold text-primary">
          {result.type}
        </span>
      </div>

      <DetailRow
        label="CREDENTIAL NUMBER"
        value={
          <span className="font-mono text-[22px] font-bold" style={{ letterSpacing: "0.06em" }}>
            {result.credential_number}
          </span>
        }
      />
      <DetailRow label="TYPE" value={CREDENTIAL_TYPE_NAMES[result.type]} />
      <DetailRow label="CREDENTIAL HOLDER" value={result.full_name ?? "-"} />
      <DetailRow label="ISSUED" value={formatMonthYear(result.issued_at)} />
      <DetailRow
        label="VALID UNTIL"
        value={result.expires_at ? formatMonthYear(result.expires_at) : "Permanent"}
      />

      {isSuspended ? (
        <>
          <div className="mt-6 rounded-xl bg-status-pending-bg px-5 py-4">
            <p className="text-[14px] leading-[1.6] text-[#92400E]">
              This credential has been suspended by Certiva. If you are the credential holder and
              believe this is an error, please contact support@certiva.space
            </p>
          </div>
          <PrivacyNote />
        </>
      ) : (
        <>
          <PrivacyNote />
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[13px] text-body">Share this result:</span>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-border bg-white px-3.5 py-1.5 text-[13px] font-medium text-primary"
            >
              {copied ? "Copied ✓" : "Copy link"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
