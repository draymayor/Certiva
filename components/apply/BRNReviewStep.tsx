"use client";

import Link from "next/link";

import { formatShortDate } from "@/lib/dashboard";
import type { BrnFormData } from "@/components/apply/BusinessInfoStep";
import type { IRNStatus } from "@/lib/utils/prerequisites";

const ID_DOCUMENT_LABELS: Record<string, string> = {
  passport: "Passport",
  drivers_license: "Driver's License",
  national_id: "National ID Card",
  residence_permit: "Residence Permit",
};

const BUSINESS_TYPE_LABELS: Record<string, string> = {
  sole_proprietorship: "Sole Proprietorship",
  llc: "Limited Liability Company (LLC)",
  corporation: "Corporation",
  partnership: "Partnership",
  non_profit: "Non-Profit Organization",
  other: "Other",
};

function SectionCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[12px] border border-[#F1F5F9]">
      <div className="flex items-center justify-between border-b border-[#F1F5F9] bg-section-alt px-5 py-3.5">
        <span className="text-sm font-semibold text-heading">{title}</span>
        <button type="button" onClick={onEdit} className="text-[13px] font-medium text-primary">
          Edit
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="shrink-0 text-[13px] font-medium text-[#94A3B8]">{label}</span>
      <span className="text-right text-[13px] font-medium text-heading">{value}</span>
    </div>
  );
}

export function BRNReviewStep({
  formData,
  userEmail,
  irnStatus,
  businessInfoStepNumber,
  businessDocsStepNumber,
  onChange,
  onSubmit,
  onBack,
  onEditStep,
  isSubmitting,
  submitError,
}: {
  formData: BrnFormData;
  userEmail: string;
  irnStatus: IRNStatus;
  businessInfoStepNumber: number;
  businessDocsStepNumber: number;
  onChange: (patch: Partial<BrnFormData>) => void;
  onSubmit: () => void;
  onBack: () => void;
  onEditStep: (step: number) => void;
  isSubmitting: boolean;
  submitError: string | null;
}) {
  const includesIRN = irnStatus !== "active";

  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Review Your Application</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Please review all information before submitting. Once submitted, your application will
        enter the review queue.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        {includesIRN && (
          <>
            <SectionCard title="Personal Information" onEdit={() => onEditStep(1)}>
              <div className="flex flex-col gap-2.5">
                <Row label="Full Name" value={formData.full_name} />
                <Row
                  label="Date of Birth"
                  value={formData.date_of_birth ? formatShortDate(formData.date_of_birth) : "—"}
                />
                <Row label="Country" value={formData.country} />
                <Row label="Phone" value={formData.phone} />
                <Row label="Email" value={userEmail} />
                <Row
                  label="ID Type"
                  value={
                    ID_DOCUMENT_LABELS[formData.id_document_type] ?? formData.id_document_type
                  }
                />
              </div>
            </SectionCard>

            <SectionCard title="ID Document" onEdit={() => onEditStep(2)}>
              <div className="flex flex-col gap-2.5">
                <Row
                  label="Document Type"
                  value={
                    ID_DOCUMENT_LABELS[formData.id_document_type] ?? formData.id_document_type
                  }
                />
                <Row
                  label="File Uploaded"
                  value={
                    <span className="text-status-verified">✓ {formData.id_document_name}</span>
                  }
                />
              </div>
            </SectionCard>

            <SectionCard title="Selfie" onEdit={() => onEditStep(3)}>
              {formData.selfie_preview && (
                <img
                  src={formData.selfie_preview}
                  alt="Captured selfie"
                  style={{
                    width: 80,
                    height: 100,
                    objectFit: "cover",
                    borderRadius: 8,
                    transform: "scaleX(-1)",
                  }}
                />
              )}
              <p className="mt-2 text-[13px] text-status-verified">✓ Selfie captured</p>
            </SectionCard>
          </>
        )}

        <SectionCard title="Business Information" onEdit={() => onEditStep(businessInfoStepNumber)}>
          <div className="flex flex-col gap-2.5">
            <Row label="Business Name" value={formData.business_name} />
            <Row
              label="Business Type"
              value={BUSINESS_TYPE_LABELS[formData.business_type] ?? formData.business_type}
            />
            <Row label="Registration Country" value={formData.registration_country} />
            <Row label="Registration Number" value={formData.registration_number} />
            <Row label="Business Email" value={formData.business_email} />
            <Row label="Business Phone" value={formData.business_phone} />
            <Row label="Website" value={formData.business_website || "—"} />
            <Row label="Owner Name" value={formData.owner_full_name} />
          </div>
        </SectionCard>

        <SectionCard title="Business Documents" onEdit={() => onEditStep(businessDocsStepNumber)}>
          <div className="flex flex-col gap-2.5">
            <Row
              label="Registration Certificate"
              value={
                <span className="text-status-verified">
                  ✓ {formData.registration_document_name}
                </span>
              }
            />
            <Row
              label="Ownership Document"
              value={formData.ownership_document_name ?? "Not provided"}
            />
          </div>
        </SectionCard>

        <SectionCard title="Application Fee" onEdit={() => onEditStep(businessDocsStepNumber)}>
          <div className="flex flex-col gap-2.5">
            <Row label="Credential" value="BRN — Business Reference Number" />
            <Row label="Amount" value="$99.00" />
            <Row
              label="Payment"
              value={
                <span style={{ color: "#F59E0B", fontWeight: 500 }}>Pending confirmation</span>
              }
            />
            {includesIRN && (
              <Row
                label="Includes"
                value={<span className="text-status-verified">IRN at no extra cost</span>}
              />
            )}
          </div>
          <p className="mt-2 text-xs text-[#94A3B8]">
            Payment will be confirmed by the Certiva team before your application enters review.
          </p>
        </SectionCard>
      </div>

      <div className="mt-6 flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={formData.terms_agreed}
          onClick={() => onChange({ terms_agreed: !formData.terms_agreed })}
          className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors ${
            formData.terms_agreed ? "border-status-verified bg-status-verified" : "border-border bg-white"
          }`}
        >
          {formData.terms_agreed && (
            <span className="text-[11px] font-bold leading-none text-white">✓</span>
          )}
        </button>
        <label className="text-sm leading-[1.5] text-body">
          I confirm that all submitted information is accurate and complete. I understand that
          providing false information may result in rejection or account termination. I agree
          to Certiva&apos;s{" "}
          <Link href="/terms" className="text-primary underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-primary underline">
            Privacy Policy
          </Link>
        </label>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={!formData.terms_agreed || isSubmitting}
        className={`mt-6 h-14 w-full rounded-[12px] text-base font-semibold text-white transition-all duration-200 ${
          !formData.terms_agreed || isSubmitting
            ? "cursor-not-allowed bg-[#94A3B8] opacity-80"
            : "bg-status-verified shadow-[0_4px_12px_rgba(16,185,129,0.25)] hover:bg-[#0D9D6E]"
        }`}
      >
        {isSubmitting ? "Submitting..." : "Submit Application →"}
      </button>

      {submitError && (
        <div className="mt-3 rounded-input border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3.5">
          <p className="text-sm text-status-rejected">{submitError}</p>
        </div>
      )}

      <div className="mt-6 flex items-center justify-start border-t border-[#F1F5F9] pt-6">
        <button
          type="button"
          onClick={onBack}
          className="rounded-input border-[1.5px] border-border px-6 py-3 text-[15px] font-medium text-[#64748B] transition-colors duration-150 hover:border-primary hover:text-primary"
        >
          ← Back
        </button>
      </div>
    </div>
  );
}
