"use client";

import { useRef, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import type { IrnFormData } from "@/components/apply/PersonalInfoStep";

const VALID_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE = 10 * 1024 * 1024;

const DOCUMENT_LABELS: Record<string, string> = {
  passport: "passport",
  drivers_license: "driver's license",
  national_id: "national ID card",
  residence_permit: "residence permit",
};

const TIPS = [
  "Ensure all four corners of the document are visible",
  "Make sure text is clearly readable, not blurry",
  "Avoid glare or shadows on the document",
  "File must be in color, not black and white",
];

export function DocumentUploadStep({
  formData,
  applicationId,
  userId,
  onChange,
  onNext,
  onBack,
  hideNav,
}: {
  formData: IrnFormData;
  applicationId: string;
  userId: string;
  onChange: (patch: Partial<IrnFormData>) => void;
  onNext?: () => void;
  onBack?: () => void;
  hideNav?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    setError(null);

    if (!VALID_TYPES.includes(file.type)) {
      setError("Only JPG, PNG, and PDF files are accepted.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File must be smaller than 10MB.");
      return;
    }

    setUploading(true);
    setProgress(0);

    // supabase-js storage uploads don't expose real progress events,
    // so we simulate a smooth indeterminate-to-near-complete ramp and
    // snap to 100% once the upload actually resolves.
    const progressTimer = setInterval(() => {
      setProgress((p) => (p < 90 ? p + 10 : p));
    }, 120);

    const supabase = createClient();
    const fileExt = file.name.split(".").pop();
    const filePath = `${userId}/${applicationId}/id-document.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("id-documents")
      .upload(filePath, file, { upsert: true });

    clearInterval(progressTimer);
    setUploading(false);

    if (uploadError) {
      setError("Upload failed. Please try again.");
      setProgress(0);
      return;
    }

    setProgress(100);
    onChange({ id_document_path: filePath, id_document_name: file.name });
  };

  const handleRemove = async () => {
    if (formData.id_document_path) {
      const supabase = createClient();
      await supabase.storage.from("id-documents").remove([formData.id_document_path]);
    }
    onChange({ id_document_path: null, id_document_name: null });
    setProgress(0);
  };

  const documentLabel = DOCUMENT_LABELS[formData.id_document_type] ?? "document";

  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Upload Your ID Document</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Upload a clear photo or scan of your {documentLabel}. The document must be fully
        visible and not expired.
      </p>

      <div className="mt-6">
        {formData.id_document_path && !uploading ? (
          <div className="flex items-center gap-3 rounded-[12px] border-[1.5px] border-status-verified px-5 py-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-badge bg-status-verified-bg text-sm font-bold text-status-verified">
              ✓
            </span>
            <div className="min-w-0 flex-1">
              <p className="break-all text-sm font-medium text-heading">
                {formData.id_document_name}
              </p>
              <p className="mt-0.5 text-xs text-status-verified">Uploaded successfully</p>
            </div>
            <button
              type="button"
              onClick={handleRemove}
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
              if (file) handleFileSelect(file);
            }}
            className={`block cursor-pointer rounded-[16px] border-2 border-dashed px-8 py-12 text-center transition-all duration-200 ${
              dragActive ? "border-primary bg-section-alt" : "border-border bg-[#FAFAFA] hover:border-primary hover:bg-section-alt"
            }`}
          >
            <span className="block text-[32px] text-[#CBD5E1]">↑</span>
            <p className="mt-3 text-[15px] font-medium text-body">
              Click to upload or drag and drop
            </p>
            <p className="mt-1 text-[13px] text-[#94A3B8]">JPG, PNG or PDF — maximum 10MB</p>
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              className="hidden"
            />
          </label>
        )}

        {error && <p className="mt-2 text-[13px] text-status-rejected">{error}</p>}
      </div>

      <div className="mt-5 rounded-[12px] border border-border bg-section-alt px-5 py-4">
        <p className="mb-2.5 text-[13px] font-semibold text-heading">
          Tips for a successful upload
        </p>
        <div className="flex flex-col gap-1.5">
          {TIPS.map((tip) => (
            <div key={tip} className="flex gap-2 text-[13px] text-[#64748B]">
              <span className="font-bold text-primary">—</span>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      {!hideNav && (
        <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-6">
          <button
            type="button"
            onClick={onBack}
            className="rounded-input border-[1.5px] border-border px-6 py-3 text-[15px] font-medium text-[#64748B] transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!formData.id_document_path}
            className={`rounded-input px-7 py-3 text-[15px] font-semibold transition-colors duration-150 ${
              formData.id_document_path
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
