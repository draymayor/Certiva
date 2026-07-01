"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { submitIrnApplicationAction } from "@/lib/actions/irn";
import { StepIndicator } from "@/components/apply/StepIndicator";
import { PersonalInfoStep, type IrnFormData } from "@/components/apply/PersonalInfoStep";
import { DocumentUploadStep } from "@/components/apply/DocumentUploadStep";
import { SelfieStep } from "@/components/apply/SelfieStep";
import { ReviewStep } from "@/components/apply/ReviewStep";

const STEPS = ["Personal Info", "Upload ID", "Selfie", "Review"];
const TEMP_ID_KEY = "certiva_irn_temp_id";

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

export function IrnWizardClient() {
  const router = useRouter();

  // tempId is a client-only identifier used to namespace localStorage progress
  // and Supabase Storage upload paths before any application row exists.
  // TODO: cleanup orphaned storage files in V2 (files uploaded under a tempId
  // that the user never submits are never deleted).
  const [tempId, setTempId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<IrnFormData>(INITIAL_FORM_DATA);
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const hasRestored = useRef(false);

  const storageKey = tempId ? `certiva_irn_application_${tempId}` : null;

  useEffect(() => {
    let id = localStorage.getItem(TEMP_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(TEMP_ID_KEY, id);
    }
    setTempId(id);

    if (!hasRestored.current) {
      hasRestored.current = true;
      const saved = localStorage.getItem(`certiva_irn_application_${id}`);
      if (saved) {
        try {
          setFormData((prev) => ({ ...prev, ...JSON.parse(saved) }));
        } catch {
          // Corrupt cache — ignore and keep defaults.
        }
      }
    }

    const loadUser = async () => {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(auth.user.id);
      setUserEmail(auth.user.email ?? "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone, country, date_of_birth")
        .eq("id", auth.user.id)
        .single();

      if (profile) {
        setFormData((prev) => ({
          ...prev,
          full_name: prev.full_name || profile.full_name || "",
          phone: prev.phone || profile.phone || "",
          country: prev.country || profile.country || "",
          date_of_birth: prev.date_of_birth || profile.date_of_birth || "",
        }));
      }

      setReady(true);
    };

    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    if (storageKey && ready) {
      localStorage.setItem(storageKey, JSON.stringify(formData));
    }
  }, [formData, storageKey, ready]);

  const handleChange = (patch: Partial<IrnFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    } else {
      router.push("/apply/irn");
    }
  };

  const handleSubmit = async () => {
    if (!tempId) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitIrnApplicationAction({
      tempId,
      fullName: formData.full_name,
      dateOfBirth: formData.date_of_birth,
      country: formData.country,
      phone: formData.phone,
      idDocumentType: formData.id_document_type,
      idDocumentPath: formData.id_document_path ?? "",
      selfiePath: formData.selfie_path ?? "",
    });

    if (!result.success) {
      setIsSubmitting(false);
      setSubmitError(result.error);
      return;
    }

    localStorage.removeItem(TEMP_ID_KEY);
    if (storageKey) localStorage.removeItem(storageKey);
    window.location.href = `/apply/irn/status/${result.applicationId}`;
  };

  if (!tempId || !ready) return null;

  return (
    <div className="mx-auto w-full max-w-[680px]">
      <button
        type="button"
        onClick={handleBack}
        className="mb-6 text-sm font-medium text-primary"
      >
        ← Back
      </button>

      <StepIndicator currentStep={currentStep} totalSteps={4} steps={STEPS} />

      {currentStep === 1 && (
        <PersonalInfoStep
          formData={formData}
          onChange={handleChange}
          onNext={() => setCurrentStep(2)}
          userEmail={userEmail}
        />
      )}

      {currentStep === 2 && (
        <DocumentUploadStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(3)}
          onBack={() => setCurrentStep(1)}
        />
      )}

      {currentStep === 3 && (
        <SelfieStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(4)}
          onBack={() => setCurrentStep(2)}
        />
      )}

      {currentStep === 4 && (
        <ReviewStep
          formData={formData}
          userEmail={userEmail}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onBack={() => setCurrentStep(3)}
          onEditStep={(step) => setCurrentStep(step)}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      )}
    </div>
  );
}
