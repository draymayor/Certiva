"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import type { TmvFormData } from "@/components/apply/MerchantInfoStep";

const VALID_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE = 10 * 1024 * 1024;

function UploadZone({
  label,
  required,
  description,
  filePath,
  fileName,
  uploading,
  progress,
  error,
  onSelect,
  onRemove,
}: {
  label: string;
  required: boolean;
  description: string;
  filePath: string | null;
  fileName: string | null;
  uploading: boolean;
  progress: number;
  error: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  const [dragActive, setDragActive] = useState(false);

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <p className="text-[14px] font-semibold text-[#1E293B]">{label}</p>
        {required ? (
          <span className="shrink-0 rounded-badge bg-status-verified-bg px-2.5 py-[3px] text-[11px] font-bold text-status-verified">
            Required
          </span>
        ) : (
          <span className="shrink-0 rounded-badge border border-border bg-section-alt px-2.5 py-[3px] text-[11px] font-semibold text-[#94A3B8]">
            Optional
          </span>
        )}
      </div>
      <p className="mb-3 text-[13px] text-[#94A3B8]">{description}</p>

      {filePath && !uploading ? (
        <div className="flex items-center gap-3 rounded-[12px] border-[1.5px] border-status-verified px-5 py-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-badge bg-status-verified-bg text-sm font-bold text-status-verified">
            ✓
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-all text-sm font-medium text-heading">{fileName}</p>
            <p className="mt-0.5 text-xs text-status-verified">Uploaded successfully</p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 text-[13px] text-[#94A3B8] transition-colors duration-150 hover:text-status-rejected"
          >
            Remove
          </button>
        </div>
      ) : uploading ? (
        <div className="rounded-[16px] border-2 border-dashed border-border bg-[#FAFAFA] px-8 py-10 text-center">
          <p className="text-sm font-medium text-heading">Uploading…</p>
          <div className="mx-auto mt-4 h-2 w-full rounded-badge bg-[#F1F5F9]">
            <div
              className="h-2 rounded-badge bg-primary transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-[13px] text-[#64748B]">Uploading... {progress}%</p>
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files?.[0];
            if (file) onSelect(file);
          }}
          className={`block cursor-pointer rounded-[16px] border-2 border-dashed px-8 py-12 text-center transition-all duration-200 ${
            dragActive
              ? "border-primary bg-section-alt"
              : "border-border bg-[#FAFAFA] hover:border-primary hover:bg-section-alt"
          }`}
        >
          <span className="block text-[32px] text-[#CBD5E1]">↑</span>
          <p className="mt-3 text-[15px] font-medium text-body">
            Click to upload or drag and drop
          </p>
          <p className="mt-1 text-[13px] text-[#94A3B8]">JPG, PNG or PDF — maximum 10MB</p>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelect(file);
            }}
            className="hidden"
          />
        </label>
      )}

      {error && <p className="mt-2 text-[13px] text-status-rejected">{error}</p>}
    </div>
  );
}

export function MerchantDocumentStep({
  formData,
  applicationId,
  userId,
  onChange,
  onNext,
  onBack,
  stepNumber,
  totalSteps,
}: {
  formData: TmvFormData;
  applicationId: string;
  userId: string;
  onChange: (patch: Partial<TmvFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber: number;
  totalSteps: number;
}) {
  const [addressUploading, setAddressUploading] = useState(false);
  const [addressProgress, setAddressProgress] = useState(0);
  const [addressError, setAddressError] = useState<string | null>(null);

  const [bankUploading, setBankUploading] = useState(false);
  const [bankProgress, setBankProgress] = useState(0);
  const [bankError, setBankError] = useState<string | null>(null);

  const [taxUploading, setTaxUploading] = useState(false);
  const [taxProgress, setTaxProgress] = useState(0);
  const [taxError, setTaxError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    if (!VALID_TYPES.includes(file.type)) return "Only JPG, PNG, and PDF files are accepted.";
    if (file.size > MAX_SIZE) return "File must be smaller than 10MB.";
    return null;
  };

  const uploadDoc = async (
    file: File,
    filename: string,
    setUploading: (v: boolean) => void,
    setProgress: (v: number) => void,
    setError: (v: string | null) => void,
    onSuccess: (path: string, name: string) => void
  ) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setUploading(true);
    setProgress(0);

    let progress = 0;
    const progressTimer = setInterval(() => {
      if (progress < 90) {
        progress += 10;
        setProgress(progress);
      }
    }, 120);

    const supabase = createClient();
    const fileExt = file.name.split(".").pop();
    const filePath = `${userId}/${applicationId}/${filename}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("business-docs")
      .upload(filePath, file, { upsert: true });

    clearInterval(progressTimer);
    setUploading(false);

    if (uploadError) {
      setError("Upload failed. Please try again.");
      setProgress(0);
      return;
    }

    setProgress(100);
    onSuccess(filePath, file.name);
  };

  const removeDoc = async (path: string | null, onDone: () => void) => {
    if (path) {
      const supabase = createClient();
      await supabase.storage.from("business-docs").remove([path]);
    }
    onDone();
  };

  const handleAddressSelect = (file: File) =>
    uploadDoc(
      file,
      "address-proof",
      setAddressUploading,
      setAddressProgress,
      setAddressError,
      (path, name) => onChange({ address_proof_path: path, address_proof_name: name })
    );

  const handleBankSelect = (file: File) =>
    uploadDoc(
      file,
      "bank-statement",
      setBankUploading,
      setBankProgress,
      setBankError,
      (path, name) => onChange({ bank_statement_path: path, bank_statement_name: name })
    );

  const handleTaxSelect = (file: File) =>
    uploadDoc(file, "tax-document", setTaxUploading, setTaxProgress, setTaxError, (path, name) =>
      onChange({ tax_document_path: path, tax_document_name: name })
    );

  const handleSkipTax = () => {
    setTaxError(null);
    onChange({ tax_document_path: null, tax_document_name: null });
  };

  const canContinue = !!formData.address_proof_path && !!formData.bank_statement_path;

  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Merchant Documents</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Upload documents that verify your merchant address and financial activity.
      </p>

      <div className="mt-6 flex flex-col gap-8">
        <UploadZone
          label="Proof of Business Address"
          required
          description="Upload a document confirming your business physical address."
          filePath={formData.address_proof_path}
          fileName={formData.address_proof_name}
          uploading={addressUploading}
          progress={addressProgress}
          error={addressError}
          onSelect={handleAddressSelect}
          onRemove={() =>
            removeDoc(formData.address_proof_path, () =>
              onChange({ address_proof_path: null, address_proof_name: null })
            )
          }
        />

        <UploadZone
          label="Bank Statement or Bank Letter"
          required
          description="Upload a recent bank statement or letter from your bank confirming account ownership in your business name."
          filePath={formData.bank_statement_path}
          fileName={formData.bank_statement_name}
          uploading={bankUploading}
          progress={bankProgress}
          error={bankError}
          onSelect={handleBankSelect}
          onRemove={() =>
            removeDoc(formData.bank_statement_path, () =>
              onChange({ bank_statement_path: null, bank_statement_name: null })
            )
          }
        />

        <div>
          <UploadZone
            label="Tax Registration Document"
            required={false}
            description="Upload your tax registration certificate or equivalent where applicable in your country."
            filePath={formData.tax_document_path}
            fileName={formData.tax_document_name}
            uploading={taxUploading}
            progress={taxProgress}
            error={taxError}
            onSelect={handleTaxSelect}
            onRemove={() =>
              removeDoc(formData.tax_document_path, () =>
                onChange({ tax_document_path: null, tax_document_name: null })
              )
            }
          />
          {!formData.tax_document_path && !taxUploading && (
            <button
              type="button"
              onClick={handleSkipTax}
              className="mt-2 cursor-pointer text-[13px] text-[#94A3B8] hover:text-[#64748B]"
            >
              Skip this document
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-[12px] border border-border bg-section-alt px-5 py-4">
        <p className="mb-2.5 text-[13px] font-semibold text-heading">Accepted documents</p>
        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-body">Proof of Address</p>
            <div className="flex flex-col gap-1.5">
              {[
                "Utility bill (electricity, water, internet)",
                "Bank statement showing business address",
                "Lease or rental agreement",
                "Government correspondence",
              ].map((tip) => (
                <div key={tip} className="flex gap-2 text-[13px] text-[#64748B]">
                  <span className="font-bold text-primary">—</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-body">Bank Ownership</p>
            <div className="flex flex-col gap-1.5">
              {[
                "Bank statement (last 3 months)",
                "Bank confirmation letter",
                "Account opening letter in business name",
              ].map((tip) => (
                <div key={tip} className="flex gap-2 text-[13px] text-[#64748B]">
                  <span className="font-bold text-primary">—</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-body">Tax Registration</p>
            <div className="flex flex-col gap-1.5">
              {[
                "Tax Identification Number certificate",
                "VAT registration certificate",
                "Business tax clearance certificate",
                "Equivalent official tax document",
              ].map((tip) => (
                <div key={tip} className="flex gap-2 text-[13px] text-[#64748B]">
                  <span className="font-bold text-primary">—</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-6">
        <div className="flex items-center gap-4">
          <span className="text-[13px] text-[#94A3B8]">
            #{stepNumber} of {totalSteps}
          </span>
          <button
            type="button"
            onClick={onBack}
            className="rounded-input border-[1.5px] border-border px-6 py-3 text-[15px] font-medium text-[#64748B] transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            ← Back
          </button>
        </div>
        <button
          type="button"
          onClick={onNext}
          disabled={!canContinue}
          className={`rounded-input px-7 py-3 text-[15px] font-semibold transition-colors duration-150 ${
            canContinue
              ? "bg-primary text-white hover:bg-primary-dark"
              : "cursor-not-allowed bg-[#94A3B8] text-white"
          }`}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
