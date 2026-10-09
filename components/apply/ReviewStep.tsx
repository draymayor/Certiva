"use client";

import Link from "next/link";

import { formatShortDate } from "@/lib/dashboard";
import type { IrnFormData } from "@/components/apply/PersonalInfoStep";

const ID_DOCUMENT_LABELS: Record<string, string> = {
  passport: "Passport",
  drivers_license: "Driver's License",
  national_id: "National ID Card",
  residence_permit: "Residence Permit",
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

export function ReviewStep({
  formData,
  userEmail,
  onChange,
  onSubmit,
  onBack,
  onEditStep,
  isSubmitting,
  submitError,
}: {
  formData: IrnFormData;
  userEmail: string;
  onChange: (patch: Partial<IrnFormData>) => void;
  onSubmit: () => void;
  onBack: () => void;
  onEditStep: (step: number) => void;
  isSubmitting: boolean;
  submitError: string | null;
}) {
  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Review Your Application</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Please review all information before submitting. Once submitted, your application will
        enter the review queue.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        <SectionCard title="Personal Information" onEdit={() => onEditStep(1)}>
          <div className="flex flex-col gap-2.5">
            <Row label="Full Name" value={formData.full_name} />
            <Row
              label="Date of Birth"
              value={formData.date_of_birth ? formatShortDate(formData.date_of_birth) : "-"}
            />
            <Row label="Country" value={formData.country} />
            <Row label="Phone" value={formData.phone} />
            <Row label="Email" value={userEmail} />
            <Row
              label="ID Type"
              value={ID_DOCUMENT_LABELS[formData.id_document_type] ?? formData.id_document_type}
            />
          </div>
        </SectionCard>

        <SectionCard title="ID Document" onEdit={() => onEditStep(2)}>
          <div className="flex flex-col gap-2.5">
            <Row
              label="Document Type"
              value={ID_DOCUMENT_LABELS[formData.id_document_type] ?? formData.id_document_type}
            />
            <Row
              label="File Uploaded"
              value={<span className="text-status-verified">✓ {formData.id_document_name}</span>}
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

        <SectionCard title="Application Fee" onEdit={() => onEditStep(4)}>
          <div className="flex flex-col gap-2.5">
            <Row label="Credential" value="IRN - Identity Reference Number" />
            <Row label="Amount" value="$49.00" />
            <Row
              label="Payment"
              value={
                <span style={{ color: "#F59E0B", fontWeight: 500 }}>Pending confirmation</span>
              }
            />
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
            formData.terms_agreed ? "border-primary bg-primary" : "border-border bg-white"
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
            : "bg-primary shadow-[0_4px_12px_rgba(59,91,219,0.25)] hover:bg-primary-dark"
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
