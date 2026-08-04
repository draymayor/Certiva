"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { submitTMVApplication } from "@/lib/actions/tmv";
import type { IRNStatus, BRNStatus } from "@/lib/utils/prerequisites";
import { StepIndicator } from "@/components/apply/StepIndicator";
import { PersonalInfoStep } from "@/components/apply/PersonalInfoStep";
import { DocumentUploadStep } from "@/components/apply/DocumentUploadStep";
import { SelfieStep } from "@/components/apply/SelfieStep";
import { BusinessInfoStep } from "@/components/apply/BusinessInfoStep";
import { BusinessDocumentStep } from "@/components/apply/BusinessDocumentStep";
import { MerchantInfoStep, type TmvFormData } from "@/components/apply/MerchantInfoStep";
import { MerchantDocumentStep } from "@/components/apply/MerchantDocumentStep";
import { TMVReviewStep } from "@/components/apply/TMVReviewStep";

const TEMP_ID_KEY = "certiva_tmv_temp_id";

const STEPS_PATH_A = ["Merchant Info", "Merchant Docs", "Review"];

const STEPS_PATH_B = [
  "Business Info",
  "Business Docs",
  "Merchant Info",
  "Merchant Docs",
  "Review",
];

const STEPS_PATH_C = [
  "Personal Info",
  "Upload ID",
  "Selfie",
  "Business Info",
  "Business Docs",
  "Merchant Info",
  "Merchant Docs",
  "Review",
];

const INITIAL_FORM_DATA: TmvFormData = {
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
  trading_name: "",
  product_type: "",
  sales_channel: "",
  business_address: "",
  address_proof_path: null,
  address_proof_name: null,
  bank_statement_path: null,
  bank_statement_name: null,
  tax_document_path: null,
  tax_document_name: null,
  terms_agreed: false,
};

function TmvWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const irnStatusParam = searchParams.get("irnStatus");
  const brnStatusParam = searchParams.get("brnStatus");
  const irnStatus: IRNStatus =
    irnStatusParam === "active" || irnStatusParam === "pending" ? irnStatusParam : "none";
  const brnStatus: BRNStatus =
    brnStatusParam === "active" || brnStatusParam === "pending" ? brnStatusParam : "none";

  const hasIRN = irnStatus === "active";
  const hasBRN = brnStatus === "active";
  const includesIRN = !hasIRN;
  const includesBRN = !hasBRN;

  const path: "A" | "B" | "C" = hasIRN && hasBRN ? "A" : hasIRN && !hasBRN ? "B" : "C";
  const steps = path === "A" ? STEPS_PATH_A : path === "B" ? STEPS_PATH_B : STEPS_PATH_C;
  const totalSteps = steps.length;

  // Step numbers per path. Path A has no personal/business steps at all;
  // Path B skips personal info/ID/selfie; Path C has every step.
  const personalInfoStepNumber = path === "C" ? 1 : undefined;
  const idDocumentStepNumber = path === "C" ? 2 : undefined;
  const selfieStepNumber = path === "C" ? 3 : undefined;
  const businessInfoStepNumber = path === "B" ? 1 : path === "C" ? 4 : undefined;
  const businessDocsStepNumber = path === "B" ? 2 : path === "C" ? 5 : undefined;
  const merchantInfoStepNumber = path === "A" ? 1 : path === "B" ? 3 : 6;
  const merchantDocsStepNumber = path === "A" ? 2 : path === "B" ? 4 : 7;
  const reviewStepNumber = path === "A" ? 3 : path === "B" ? 5 : 8;

  const [tempId, setTempId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<TmvFormData>(INITIAL_FORM_DATA);
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const hasRestored = useRef(false);

  const storageKey = tempId ? `certiva_tmv_application_${tempId}` : null;

  useEffect(() => {
    let id = localStorage.getItem(TEMP_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(TEMP_ID_KEY, id);
    }
    setTempId(id);

    if (!hasRestored.current) {
      hasRestored.current = true;
      const saved = localStorage.getItem(`certiva_tmv_application_${id}`);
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
        .eq("type", "tmv")
        .eq("payment_status", "paid")
        .is("submitted_at", null)
        .limit(1)
        .maybeSingle();

      if (!paidDraft) {
        router.replace(`/apply/tmv?irnStatus=${irnStatus}&brnStatus=${brnStatus}`);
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

  const handleChange = (patch: Partial<TmvFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    } else {
      router.push("/apply/tmv");
    }
  };

  const handleSubmit = async () => {
    if (!tempId) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitTMVApplication(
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
        registrationDocumentPath: formData.registration_document_path ?? undefined,
        ownershipDocumentPath: formData.ownership_document_path,
        tradingName: formData.trading_name,
        productType: formData.product_type,
        salesChannel: formData.sales_channel,
        businessAddress: formData.business_address,
        addressProofPath: formData.address_proof_path ?? "",
        bankStatementPath: formData.bank_statement_path ?? "",
        taxDocumentPath: formData.tax_document_path,
      },
      irnStatus,
      brnStatus,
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
    window.location.href = `/apply/tmv/status/${result.applicationId}`;
  };

  if (!tempId || !ready) return null;

  return (
    <div className="mx-auto w-full max-w-[680px]">
      <button type="button" onClick={handleBack} className="mb-6 text-sm font-medium text-primary">
        ← Back
      </button>

      <StepIndicator currentStep={currentStep} totalSteps={totalSteps} steps={steps} />

      {includesIRN && currentStep === personalInfoStepNumber && (
        <PersonalInfoStep
          formData={formData}
          onChange={handleChange}
          onNext={() => setCurrentStep(idDocumentStepNumber!)}
          userEmail={userEmail}
        />
      )}

      {includesIRN && currentStep === idDocumentStepNumber && (
        <DocumentUploadStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(selfieStepNumber!)}
          onBack={() => setCurrentStep(personalInfoStepNumber!)}
        />
      )}

      {includesIRN && currentStep === selfieStepNumber && (
        <SelfieStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(businessInfoStepNumber ?? merchantInfoStepNumber)}
          onBack={() => setCurrentStep(idDocumentStepNumber!)}
        />
      )}

      {includesBRN && currentStep === businessInfoStepNumber && (
        <BusinessInfoStep
          formData={formData}
          onChange={handleChange}
          onNext={() => setCurrentStep(businessDocsStepNumber!)}
          onBack={() =>
            includesIRN ? setCurrentStep(selfieStepNumber!) : handleBack()
          }
          stepNumber={businessInfoStepNumber!}
          totalSteps={totalSteps}
        />
      )}

      {includesBRN && currentStep === businessDocsStepNumber && (
        <BusinessDocumentStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(merchantInfoStepNumber)}
          onBack={() => setCurrentStep(businessInfoStepNumber!)}
          stepNumber={businessDocsStepNumber!}
          totalSteps={totalSteps}
        />
      )}

      {currentStep === merchantInfoStepNumber && (
        <MerchantInfoStep
          formData={formData}
          onChange={handleChange}
          onNext={() => setCurrentStep(merchantDocsStepNumber)}
          onBack={() =>
            includesBRN ? setCurrentStep(businessDocsStepNumber!) : handleBack()
          }
          stepNumber={merchantInfoStepNumber}
          totalSteps={totalSteps}
        />
      )}

      {currentStep === merchantDocsStepNumber && (
        <MerchantDocumentStep
          formData={formData}
          applicationId={tempId}
          userId={userId}
          onChange={handleChange}
          onNext={() => setCurrentStep(reviewStepNumber)}
          onBack={() => setCurrentStep(merchantInfoStepNumber)}
          stepNumber={merchantDocsStepNumber}
          totalSteps={totalSteps}
        />
      )}

      {currentStep === reviewStepNumber && (
        <TMVReviewStep
          formData={formData}
          userEmail={userEmail}
          irnStatus={irnStatus}
          brnStatus={brnStatus}
          personalInfoStepNumber={personalInfoStepNumber}
          idDocumentStepNumber={idDocumentStepNumber}
          selfieStepNumber={selfieStepNumber}
          businessInfoStepNumber={businessInfoStepNumber}
          businessDocsStepNumber={businessDocsStepNumber}
          merchantInfoStepNumber={merchantInfoStepNumber}
          merchantDocsStepNumber={merchantDocsStepNumber}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onBack={() => setCurrentStep(merchantDocsStepNumber)}
          onEditStep={(step) => setCurrentStep(step)}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      )}
    </div>
  );
}

export default function TmvApplyPage() {
  return (
    <Suspense fallback={null}>
      <TmvWizardInner />
    </Suspense>
  );
}
