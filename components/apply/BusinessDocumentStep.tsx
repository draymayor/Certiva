"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import type { BrnFormData } from "@/components/apply/BusinessInfoStep";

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

export function BusinessDocumentStep({
  formData,
  applicationId,
  userId,
  onChange,
  onNext,
  onBack,
  stepNumber,
  totalSteps,
  hideNav,
}: {
  formData: BrnFormData;
  applicationId: string;
  userId: string;
  onChange: (patch: Partial<BrnFormData>) => void;
  onNext?: () => void;
  onBack?: () => void;
  stepNumber?: number;
  totalSteps?: number;
  hideNav?: boolean;
}) {
  const [regUploading, setRegUploading] = useState(false);
  const [regProgress, setRegProgress] = useState(0);
  const [regError, setRegError] = useState<string | null>(null);

  const [ownUploading, setOwnUploading] = useState(false);
  const [ownProgress, setOwnProgress] = useState(0);
  const [ownError, setOwnError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    if (!VALID_TYPES.includes(file.type)) return "Only JPG, PNG, and PDF files are accepted.";
    if (file.size > MAX_SIZE) return "File must be smaller than 10MB.";
    return null;
  };

  const handleRegistrationSelect = async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setRegError(validationError);
      return;
    }
    setRegError(null);
    setRegUploading(true);
    setRegProgress(0);

    const progressTimer = setInterval(() => {
      setRegProgress((p) => (p < 90 ? p + 10 : p));
    }, 120);

    const supabase = createClient();
    const fileExt = file.name.split(".").pop();
    const filePath = `${userId}/${applicationId}/registration-cert.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("business-docs")
      .upload(filePath, file, { upsert: true });

    clearInterval(progressTimer);
    setRegUploading(false);

    if (uploadError) {
      setRegError("Upload failed. Please try again.");
      setRegProgress(0);
      return;
    }

    setRegProgress(100);
    onChange({ registration_document_path: filePath, registration_document_name: file.name });
  };

  const handleRegistrationRemove = async () => {
    if (formData.registration_document_path) {
      const supabase = createClient();
      await supabase.storage.from("business-docs").remove([formData.registration_document_path]);
    }
    onChange({ registration_document_path: null, registration_document_name: null });
    setRegProgress(0);
  };

  const handleOwnershipSelect = async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setOwnError(validationError);
      return;
    }
    setOwnError(null);
    setOwnUploading(true);
    setOwnProgress(0);

    const progressTimer = setInterval(() => {
      setOwnProgress((p) => (p < 90 ? p + 10 : p));
    }, 120);

    const supabase = createClient();
    const fileExt = file.name.split(".").pop();
    const filePath = `${userId}/${applicationId}/ownership-doc.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("business-docs")
      .upload(filePath, file, { upsert: true });

    clearInterval(progressTimer);
    setOwnUploading(false);

    if (uploadError) {
      setOwnError("Upload failed. Please try again.");
      setOwnProgress(0);
      return;
    }

    setOwnProgress(100);
    onChange({ ownership_document_path: filePath, ownership_document_name: file.name });
  };

  const handleOwnershipRemove = async () => {
    if (formData.ownership_document_path) {
      const supabase = createClient();
      await supabase.storage.from("business-docs").remove([formData.ownership_document_path]);
    }
    onChange({ ownership_document_path: null, ownership_document_name: null });
    setOwnProgress(0);
  };

  const handleSkipOwnership = () => {
    setOwnError(null);
    onChange({ ownership_document_path: null, ownership_document_name: null });
  };

  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Business Documents</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Upload your business registration documents. All documents must be official and clearly
        readable.
      </p>

      <div className="mt-6 flex flex-col gap-8">
        <UploadZone
          label="Business Registration Certificate"
          required
          description="Upload your official business registration certificate or certificate of incorporation."
          filePath={formData.registration_document_path}
          fileName={formData.registration_document_name}
          uploading={regUploading}
          progress={regProgress}
          error={regError}
          onSelect={handleRegistrationSelect}
          onRemove={handleRegistrationRemove}
        />

        <div>
          <UploadZone
            label="Proof of Ownership or Authorization"
            required={false}
            description="Upload a document showing you are the owner or authorized representative of this business."
            filePath={formData.ownership_document_path}
            fileName={formData.ownership_document_name}
            uploading={ownUploading}
            progress={ownProgress}
            error={ownError}
            onSelect={handleOwnershipSelect}
            onRemove={handleOwnershipRemove}
          />
          {!formData.ownership_document_path && !ownUploading && (
            <button
              type="button"
              onClick={handleSkipOwnership}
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
            <p className="mb-1.5 text-[13px] font-medium text-body">Registration Certificate</p>
            <div className="flex flex-col gap-1.5">
              {[
                "Business Registration Certificate",
                "Certificate of Incorporation",
                "Government Registration Record",
                "Equivalent official registration document",
              ].map((tip) => (
                <div key={tip} className="flex gap-2 text-[13px] text-[#64748B]">
                  <span className="font-bold text-primary">—</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-body">Proof of Ownership</p>
            <div className="flex flex-col gap-1.5">
              {[
                "Director/Officer appointment letter",
                "Company resolution or board minutes",
                "Government-issued business license showing owner name",
                "Equivalent authorization document",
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

      {!hideNav && (
        <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-6">
          <div className="flex items-center gap-4">
            {stepNumber && totalSteps && (
              <span className="text-[13px] text-[#94A3B8]">
                #{stepNumber} of {totalSteps}
              </span>
            )}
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
            disabled={!formData.registration_document_path}
            className={`rounded-input px-7 py-3 text-[15px] font-semibold transition-colors duration-150 ${
              formData.registration_document_path
                ? "bg-primary text-white hover:bg-primary-dark"
                : "cursor-not-allowed bg-[#94A3B8] text-white"
            }`}
          >
            Continue →
          </button>
        </div>
      )}
    </div>
  );
}
