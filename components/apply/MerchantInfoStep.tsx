"use client";

import { useRef, useState } from "react";

import type { BrnFormData } from "@/components/apply/BusinessInfoStep";

export type TmvFormData = BrnFormData & {
  trading_name: string;
  product_type: string;
  sales_channel: string;
  business_address: string;
  address_proof_path: string | null;
  address_proof_name: string | null;
  bank_statement_path: string | null;
  bank_statement_name: string | null;
  tax_document_path: string | null;
  tax_document_name: string | null;
};

const SALES_CHANNELS = [
  { value: "online_store", label: "Online Store (own website)" },
  { value: "marketplace", label: "Marketplace (Amazon, Etsy, Jumia etc)" },
  { value: "social_media", label: "Social Media (Instagram, Facebook etc)" },
  { value: "physical_store", label: "Physical Store / Retail" },
  { value: "both", label: "Both Online and Physical" },
  { value: "b2b_wholesale", label: "B2B / Wholesale" },
  { value: "other", label: "Other" },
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

export function MerchantInfoStep({
  formData,
  onChange,
  onNext,
  onBack,
  stepNumber,
  totalSteps,
}: {
  formData: TmvFormData;
  onChange: (patch: Partial<TmvFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber: number;
  totalSteps: number;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};

    if (!formData.product_type.trim()) {
      errs.product_type = "Please describe what products or services you sell.";
    }
    if (!formData.sales_channel) errs.sales_channel = "Please select your primary sales channel.";
    if (!formData.business_address.trim()) {
      errs.business_address = "Business address is required.";
    } else if (formData.business_address.trim().length < 10) {
      errs.business_address = "Please enter your full business address.";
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
      <h2 className="text-xl font-bold text-heading">Merchant Information</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Tell us about your merchant activity and what you sell.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div ref={(el) => { fieldRefs.current.trading_name = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Trading Name
            </label>
            <input
              type="text"
              value={formData.trading_name}
              onChange={(e) => onChange({ trading_name: e.target.value })}
              placeholder="Name customers know you by (if different from business name)"
              className={fieldClasses(false)}
            />
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Leave blank if same as your registered business name.
            </p>
          </div>

          <div ref={(el) => { fieldRefs.current.product_type = el; }}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              Products / Services Sold
            </label>
            <input
              type="text"
              value={formData.product_type}
              onChange={(e) => onChange({ product_type: e.target.value })}
              placeholder="e.g. Electronics, Clothing, Digital Services, Food & Beverage"
              className={fieldClasses(!!errors.product_type)}
            />
            {errors.product_type && (
              <p className="mt-1.5 text-xs text-status-rejected">{errors.product_type}</p>
            )}
          </div>
        </div>

        <div ref={(el) => { fieldRefs.current.sales_channel = el; }}>
          <label className="mb-1.5 block text-[13px] font-medium text-body">
            Primary Sales Channel
          </label>
          <div className="relative">
            <select
              value={formData.sales_channel}
              onChange={(e) => onChange({ sales_channel: e.target.value })}
              className={`${fieldClasses(!!errors.sales_channel)} appearance-none pr-10`}
            >
              <option value="" disabled>
                Select primary channel
              </option>
              {SALES_CHANNELS.map((channel) => (
                <option key={channel.value} value={channel.value}>
                  {channel.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
              ∨
            </span>
          </div>
          {errors.sales_channel && (
            <p className="mt-1.5 text-xs text-status-rejected">{errors.sales_channel}</p>
          )}
        </div>

        <div ref={(el) => { fieldRefs.current.business_address = el; }}>
          <label className="mb-1.5 block text-[13px] font-medium text-body">
            Business Physical Address
          </label>
          <textarea
            rows={2}
            value={formData.business_address}
            onChange={(e) => onChange({ business_address: e.target.value })}
            placeholder="Full physical business address including city, state, and country"
            className={`${fieldClasses(!!errors.business_address)} h-auto resize-none py-3`}
          />
          {errors.business_address ? (
            <p className="mt-1.5 text-xs text-status-rejected">{errors.business_address}</p>
          ) : (
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Must match the address on your proof of address document.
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
