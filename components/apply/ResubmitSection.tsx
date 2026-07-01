"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { resubmitIrnApplicationAction } from "@/lib/actions/irn";
import { DocumentUploadStep } from "@/components/apply/DocumentUploadStep";
import { SelfieStep } from "@/components/apply/SelfieStep";
import type { IrnFormData } from "@/components/apply/PersonalInfoStep";

const INITIAL_FORM_DATA: IrnFormData = {
  full_name: "",
  date_of_birth: "",
  country: "",
  phone: "",
  id_document_type: "",
  id_document_path: null,
  id_document_name: null,
  selfie_path: null,
  selfie_preview: null,
  terms_agreed: false,
};

export function ResubmitSection({
  applicationId,
  userId,
}: {
  applicationId: string;
  userId: string;
}) {
  const router = useRouter();
  const [formData, setFormData] = useState<IrnFormData>(INITIAL_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (patch: Partial<IrnFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleResubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    const result = await resubmitIrnApplicationAction({
      applicationId,
      idDocumentPath: formData.id_document_path ?? undefined,
      selfiePath: formData.selfie_path ?? undefined,
    });

    if (!result.success) {
      setIsSubmitting(false);
      setError(result.error);
      return;
    }

    router.refresh();
  };

  const canResubmit = !!(formData.id_document_path || formData.selfie_path);

  return (
    <div className="mt-6">
      <h3 className="mb-4 text-base font-bold text-heading">Upload New Documents</h3>

      <div className="flex flex-col gap-5">
        <DocumentUploadStep
          formData={formData}
          applicationId={applicationId}
          userId={userId}
          onChange={handleChange}
          hideNav
        />
        <SelfieStep
          formData={formData}
          applicationId={applicationId}
          userId={userId}
          onChange={handleChange}
          hideNav
        />
      </div>

      <button
        type="button"
        onClick={handleResubmit}
        disabled={!canResubmit || isSubmitting}
        className={`mt-5 h-[52px] w-full rounded-input text-[15px] font-semibold text-white transition-colors duration-150 ${
          !canResubmit || isSubmitting
            ? "cursor-not-allowed bg-[#94A3B8]"
            : "bg-primary hover:bg-primary-dark"
        }`}
      >
        {isSubmitting ? "Resubmitting..." : "Resubmit Application"}
      </button>

      {error && <p className="mt-2 text-[13px] text-status-rejected">{error}</p>}
    </div>
  );
}
