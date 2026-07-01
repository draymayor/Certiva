"use client";

import { useRef, useState } from "react";

import { COUNTRIES } from "@/lib/countries";
import type { IrnFormData } from "@/components/apply/PersonalInfoStep";

export type BrnFormData = IrnFormData & {
  business_name: string;
  business_type: string;
  registration_country: string;
  registration_number: string;
  business_email: string;
  business_phone: string;
  business_website: string;
  owner_full_name: string;
  registration_document_path: string | null;
  registration_document_name: string | null;
  ownership_document_path: string | null;
  ownership_document_name: string | null;
};

const BUSINESS_TYPES = [
  { value: "sole_proprietorship", label: "Sole Proprietorship" },
  { value: "llc", label: "Limited Liability Company (LLC)" },
  { value: "corporation", label: "Corporation" },
  { value: "partnership", label: "Partnership" },
  { value: "non_profit", label: "Non-Profit Organization" },
  { value: "other", label: "Other" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
  "h-[52px] w-full rounded-[10px] border-[1.5px] bg-white px-4 text-[15px] text-heading outline-none transition-all duration-150";

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? "border-status-rejected"
      : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]"
  }`;
}

export function BusinessInfoStep({
  formData,
  onChange,
  onNext,
  onBack,
  stepNumber,
  totalSteps,
}: {
  formData: BrnFormData;
  onChange: (patch: Partial<BrnFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber: number;
  totalSteps: number;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};

    if (!formData.business_name.trim()) errs.business_name = "Business legal name is required.";
    if (!formData.business_type) errs.business_type = "Please select a business type.";
    if (!formData.registration_country) {
      errs.registration_country = "Please select the country of registration.";
    }
    if (!formData.registration_number.trim()) {
      errs.registration_number = "Business registration number is required.";
    }
    if (!formData.business_email.trim() || !EMAIL_REGEX.test(formData.business_email.trim())) {
      errs.business_email = "Please enter a valid business email address.";
    }
    if (!formData.business_phone.trim()) errs.business_phone = "Business phone is required.";
    if (!formData.business_website.trim()) {
      errs.business_website = "Please enter your business website.";
    } else if (
      !formData.business_website.trim().startsWith("http://") &&
      !formData.business_website.trim().startsWith("https://")
    ) {
      errs.business_website = "Website must start with http:// or https://";
    }
    if (!formData.owner_full_name.trim()) {
      errs.owner_full_name = "Owner / authorized representative name is required.";
    }

    return errs;
  };

  const handleNext = () => {
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstKey = Object.keys(validationErrors)[0];
      fieldRefs.current[firstKey]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    onNext();
  };

  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Business Information</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Enter your business details exactly as they appear on your registration documents.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div ref={(el) => { fieldRefs.current.business_name = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Business Legal Name
            </label>
            <input
              type="text"
              value={formData.business_name}
              onChange={(e) => onChange({ business_name: e.target.value })}
              placeholder="Registered business name"
              className={fieldClasses(!!errors.business_name)}
            />
            {errors.business_name && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.business_name}</p>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.business_type = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Business Type
            </label>
            <div className="relative">
              <select
                value={formData.business_type}
                onChange={(e) => onChange({ business_type: e.target.value })}
                className={`${fieldClasses(!!errors.business_type)} appearance-none pr-10`}
              >
                <option value="" disabled>
                  Select business type
                </option>
                {BUSINESS_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
                ∨
              </span>
            </div>
            {errors.business_type && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.business_type}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div ref={(el) => { fieldRefs.current.registration_country = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Country of Registration
            </label>
            <div className="relative">
              <select
                value={formData.registration_country}
                onChange={(e) => onChange({ registration_country: e.target.value })}
                className={`${fieldClasses(!!errors.registration_country)} appearance-none pr-10`}
              >
                <option value="" disabled>
                  Select country of registration
                </option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
                ∨
              </span>
            </div>
            {errors.registration_country && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.registration_country}</p>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.registration_number = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Business Registration Number
            </label>
            <input
              type="text"
              value={formData.registration_number}
              onChange={(e) => onChange({ registration_number: e.target.value })}
              placeholder="Official registration number"
              className={fieldClasses(!!errors.registration_number)}
            />
            {errors.registration_number ? (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.registration_number}</p>
            ) : (
              <p className="mt-1.5 text-xs text-[#94A3B8]">
                Enter the number exactly as it appears on your registration certificate.
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div ref={(el) => { fieldRefs.current.business_email = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Business Email
            </label>
            <input
              type="email"
              value={formData.business_email}
              onChange={(e) => onChange({ business_email: e.target.value })}
              placeholder="business@example.com"
              className={fieldClasses(!!errors.business_email)}
            />
            {errors.business_email && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.business_email}</p>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.business_phone = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Business Phone
            </label>
            <input
              type="tel"
              value={formData.business_phone}
              onChange={(e) => onChange({ business_phone: e.target.value })}
              placeholder="+1 234 567 8900"
              className={fieldClasses(!!errors.business_phone)}
            />
            {errors.business_phone && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.business_phone}</p>
            )}
          </div>
        </div>

        <div ref={(el) => { fieldRefs.current.business_website = el; }}>
          <label className="mb-1.5 block text-[13px] font-medium text-body">
            Business Website
          </label>
          <input
            type="url"
            value={formData.business_website}
            onChange={(e) => onChange({ business_website: e.target.value })}
            placeholder="https://yourbusiness.com"
            className={fieldClasses(!!errors.business_website)}
          />
          {errors.business_website && (
            <p className="mt-1.5 text-xs text-status-rejected">{errors.business_website}</p>
          )}
        </div>

        <div ref={(el) => { fieldRefs.current.owner_full_name = el; }}>
          <label className="mb-1.5 block text-[13px] font-medium text-body">
            Owner / Authorized Representative Name
          </label>
          <input
            type="text"
            value={formData.owner_full_name}
            onChange={(e) => onChange({ owner_full_name: e.target.value })}
            placeholder="Full legal name of owner or authorized representative"
            className={fieldClasses(!!errors.owner_full_name)}
          />
          {errors.owner_full_name ? (
            <p className="mt-1.5 text-xs text-status-rejected">{errors.owner_full_name}</p>
          ) : (
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              This must match the person who will complete identity verification.
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-6">
        <span className="text-[13px] text-[#94A3B8]">
          #{stepNumber} of {totalSteps}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-input border-[1.5px] border-border px-6 py-3 text-[15px] font-medium text-[#64748B] transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="rounded-input bg-primary px-7 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-primary-dark"
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}
