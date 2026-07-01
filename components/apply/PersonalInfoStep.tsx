"use client";

import { useRef, useState } from "react";

import { COUNTRIES } from "@/lib/countries";

export type IrnFormData = {
  full_name: string;
  date_of_birth: string;
  country: string;
  phone: string;
  id_document_type: string;
  id_document_path: string | null;
  id_document_name: string | null;
  selfie_path: string | null;
  selfie_preview: string | null;
  terms_agreed: boolean;
};

const ID_DOCUMENT_TYPES = [
  { value: "passport", label: "Passport" },
  { value: "drivers_license", label: "Driver's License" },
  { value: "national_id", label: "National ID Card" },
  { value: "residence_permit", label: "Residence Permit" },
];

const inputBase =
  "h-[52px] w-full rounded-[10px] border-[1.5px] bg-white px-4 text-[15px] text-heading outline-none transition-all duration-150";

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? "border-status-rejected"
      : "border-border focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]"
  }`;
}

function isAdult(dateOfBirth: string): boolean {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 18;
}

export function PersonalInfoStep({
  formData,
  onChange,
  onNext,
  userEmail,
}: {
  formData: IrnFormData;
  onChange: (patch: Partial<IrnFormData>) => void;
  onNext: () => void;
  userEmail: string;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};

    if (!formData.full_name.trim()) errs.full_name = "Full legal name is required.";
    if (!formData.date_of_birth) {
      errs.date_of_birth = "Date of birth is required.";
    } else if (!isAdult(formData.date_of_birth)) {
      errs.date_of_birth = "You must be at least 18 years old to apply.";
    }
    if (!formData.country) errs.country = "Please select your country.";
    if (!formData.phone.trim()) errs.phone = "Phone number is required.";
    if (!formData.id_document_type) errs.id_document_type = "Please select a document type.";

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
      <h2 className="text-xl font-bold text-heading">Personal Information</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Confirm your details. This information must match your government-issued ID.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div ref={(el) => { fieldRefs.current.full_name = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Full Legal Name
            </label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => onChange({ full_name: e.target.value })}
              placeholder="As it appears on your ID"
              className={fieldClasses(!!errors.full_name)}
            />
            {errors.full_name && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.full_name}</p>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.date_of_birth = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Date of Birth
            </label>
            <input
              type="date"
              value={formData.date_of_birth}
              onChange={(e) => onChange({ date_of_birth: e.target.value })}
              className={fieldClasses(!!errors.date_of_birth)}
            />
            {errors.date_of_birth ? (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.date_of_birth}</p>
            ) : (
              <p className="mt-1.5 text-xs text-[#94A3B8]">You must be 18 or older to apply.</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div ref={(el) => { fieldRefs.current.country = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Country of Residence
            </label>
            <div className="relative">
              <select
                value={formData.country}
                onChange={(e) => onChange({ country: e.target.value })}
                className={`${fieldClasses(!!errors.country)} appearance-none pr-10`}
              >
                <option value="" disabled>
                  Select your country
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
            {errors.country && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.country}</p>
            )}
          </div>

          <div ref={(el) => { fieldRefs.current.phone = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
              placeholder="+1 234 567 8900"
              className={fieldClasses(!!errors.phone)}
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.phone}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-body">
            Email Address
          </label>
          <input
            type="email"
            value={userEmail}
            readOnly
            className={`${inputBase} cursor-not-allowed border-border bg-section-alt text-[#94A3B8]`}
          />
          <p className="mt-1.5 text-xs text-[#94A3B8]">
            This email is linked to your Certiva account and cannot be changed here.
          </p>
        </div>

        <div ref={(el) => { fieldRefs.current.id_document_type = el; }}>
          <label className="mb-1.5 block text-[13px] font-medium text-body">
            ID Document Type
          </label>
          <div className="relative">
            <select
              value={formData.id_document_type}
              onChange={(e) => onChange({ id_document_type: e.target.value })}
              className={`${fieldClasses(!!errors.id_document_type)} appearance-none pr-10`}
            >
              <option value="" disabled>
                Select document type
              </option>
              {ID_DOCUMENT_TYPES.map((doc) => (
                <option key={doc.value} value={doc.value}>
                  {doc.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
              ∨
            </span>
          </div>
          {errors.id_document_type && (
            <p className="mt-1.5 text-xs text-status-rejected">{errors.id_document_type}</p>
          )}

          <div className="mt-2 rounded-input border border-border bg-section-alt px-4 py-3">
            <p className="text-[13px] leading-[1.5] text-[#64748B]">
              Accepted documents: Passport, Driver&apos;s License, National ID Card, or
              Residence Permit. Documents must be valid and not expired.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-6">
        <span className="text-[13px] text-[#94A3B8]">#1 of 4</span>
        <button
          type="button"
          onClick={handleNext}
          className="rounded-input bg-primary px-7 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-primary-dark"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
