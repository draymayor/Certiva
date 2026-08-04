"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { submitBRNApplication } from "@/lib/actions/brn";
import type { IRNStatus } from "@/lib/utils/prerequisites";
import { StepIndicator } from "@/components/apply/StepIndicator";
import { PersonalInfoStep } from "@/components/apply/PersonalInfoStep";
import { DocumentUploadStep } from "@/components/apply/DocumentUploadStep";
import { SelfieStep } from "@/components/apply/SelfieStep";
import { BusinessInfoStep, type BrnFormData } from "@/components/apply/BusinessInfoStep";
import { BusinessDocumentStep } from "@/components/apply/BusinessDocumentStep";
import { BRNReviewStep } from "@/components/apply/BRNReviewStep";

const TEMP_ID_KEY = "certiva_brn_temp_id";

const STEPS_WITH_IRN = [
  "Personal Info",
  "Upload ID",
  "Selfie",
  "Business Info",
  "Business Docs",
  "Review",
];

const STEPS_WITHOUT_IRN = ["Business Info", "Business Docs", "Review"];

const INITIAL_FORM_DATA: BrnFormData = {
  full_name: "",
  date_of_birth: "",
  country: "",
  phone: "",
  id_document_type: "",
  id_document_path: null,
  id_document_name: null,
  selfie_path: null,
  selfie_preview: null,
  business_name: "",
  business_type: "",
  registration_country: "",
  registration_number: "",
  business_email: "",
  business_phone: "",
  business_website: "",
  owner_full_name: "",
  registration_document_path: null,
  registration_document_name: null,
  ownership_document_path: null,
  ownership_document_name: null,
  terms_agreed: false,
};

function BrnWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const irnStatusParam = searchParams.get("irnStatus");
  const irnStatus: IRNStatus =
    irnStatusParam === "active" || irnStatusParam === "pending" ? irnStatusParam : "none";

  const includesIRN = irnStatus !== "active";
  const steps = includesIRN ? STEPS_WITH_IRN : STEPS_WITHOUT_IRN;
  const totalSteps = steps.length;

  const businessInfoStepNumber = includesIRN ? 4 : 1;
  const businessDocsStepNumber = includesIRN ? 5 : 2;
  const reviewStepNumber = includesIRN ? 6 : 3;

  const [tempId, setTempId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<BrnFormData>(INITIAL_FORM_DATA);
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const hasRestored = useRef(false);

  const storageKey = tempId ? `certiva_brn_application_${tempId}` : null;

  useEffect(() => {
    let id = localStorage.getItem(TEMP_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(TEMP_ID_KEY, id);
    }
    setTempId(id);

    if (!hasRestored.current) {
      hasRestored.current = true;
      const saved = localStorage.getItem(`certiva_brn_application_${id}`);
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

      const { data: paidDraft } = await supabase
        .from("applications")
        .select("id")
        .eq("user_id", auth.user.id)
        .eq("type", "brn")
        .eq("payment_status", "paid")
        .is("submitted_at", null)
        .limit(1)
        .maybeSingle();

      if (!paidDraft) {
        router.replace(`/apply/brn?irnStatus=${irnStatus}`);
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

  const handleChange = (patch: Partial<BrnFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    } else {
      router.push("/apply/brn");
    }
  };

  const handleSubmit = async () => {
    if (!tempId) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitBRNApplication(
      {
        fullName: formData.full_name,
        dateOfBirth: formData.date_of_birth,
        country: formData.country,
        phone: formData.phone,
        idDocumentType: formData.id_document_type,
        idDocumentPath: formData.id_document_path ?? undefined,
        selfiePath: formData.selfie_path ?? undefined,
        businessName: formData.business_name,
        businessType: formData.business_type,
        registrationCountry: formData.registration_country,
        registrationNumber: formData.registration_number,
        businessEmail: formData.business_email,
        businessPhone: formData.business_phone,
        businessWebsite: formData.business_website,
        ownerFullName: formData.owner_full_name,
        registrationDocumentPath: formData.registration_document_path ?? "",
        ownershipDocumentPath: formData.ownership_document_path,
      },
      irnStatus,
      userId,
      userEmail,
      tempId
    );

    if (!result.success) {
      setIsSubmitting(false);
      setSubmitError(result.error);
      return;
    }

    localStorage.removeItem(TEMP_ID_KEY);
    if (storageKey) localStorage.removeItem(storageKey);
    window.location.href = `/apply/brn/status/${result.applicationId}`;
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

      <StepIndicator currentStep={currentStep} totalSteps={totalSteps} steps={steps} />

      {includesIRN && currentStep === 1 && (
        <PersonalInfoStep
          formData={formData}
          onChange={handleChange}
          onNext={() => setCurrentStep(2)}
          userEmail={userEmail}
        />
      )}

      {includesIRN && currentStep === 2 && (
        <DocumentUploadStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(3)}
          onBack={() => setCurrentStep(1)}
        />
      )}

      {includesIRN && currentStep === 3 && (
        <SelfieStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(4)}
          onBack={() => setCurrentStep(2)}
        />
      )}

      {currentStep === businessInfoStepNumber && (
        <BusinessInfoStep
          formData={formData}
          onChange={handleChange}
          onNext={() => setCurrentStep(businessDocsStepNumber)}
          onBack={handleBack}
          stepNumber={businessInfoStepNumber}
          totalSteps={totalSteps}
        />
      )}

      {currentStep === businessDocsStepNumber && (
        <BusinessDocumentStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(reviewStepNumber)}
          onBack={() => setCurrentStep(businessInfoStepNumber)}
          stepNumber={businessDocsStepNumber}
          totalSteps={totalSteps}
        />
      )}

      {currentStep === reviewStepNumber && (
        <BRNReviewStep
          formData={formData}
          userEmail={userEmail}
          irnStatus={irnStatus}
          businessInfoStepNumber={businessInfoStepNumber}
          businessDocsStepNumber={businessDocsStepNumber}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onBack={() => setCurrentStep(businessDocsStepNumber)}
          onEditStep={(step) => setCurrentStep(step)}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      )}
    </div>
  );
}

export default function BrnApplyPage() {
  return (
    <Suspense fallback={null}>
      <BrnWizardInner />
    </Suspense>
  );
}
