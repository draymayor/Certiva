"use client";

import { formatCredentialInput, isValidCredentialFormat } from "@/lib/verify";

export function CredentialSearch({
  value,
  onChange,
  onSubmit,
  loading,
  touched,
  onTouched,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
  touched: boolean;
  onTouched: () => void;
}) {
  const showError = touched && value.length >= 3 && !isValidCredentialFormat(value);

  const handleChange = (raw: string) => {
    onChange(formatCredentialInput(raw));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTouched();
    if (value && !loading) onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-12 max-w-[640px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
        <input
          type="text"
          inputMode="text"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={onTouched}
          placeholder="e.g. IRN-X7K4-M9P2-Q8L1"
          className={`h-[76px] w-full rounded-2xl border-2 bg-white px-6 text-lg text-heading outline-none transition-all duration-200 placeholder:text-[#CBD5E1] sm:h-[68px] sm:flex-1 sm:rounded-l-2xl sm:rounded-r-none sm:px-7 sm:text-lg ${
            showError
              ? "border-status-rejected focus:shadow-[0_0_0_4px_rgba(239,68,68,0.10)]"
              : "border-border focus:border-primary focus:shadow-[0_0_0_4px_rgba(59,91,219,0.10),0_4px_16px_rgba(59,91,219,0.06)]"
          }`}
          style={{
            letterSpacing: "0.05em",
            boxShadow: showError ? undefined : "0 4px 16px rgba(59,91,219,0.06)",
          }}
        />
        <button
          type="submit"
          disabled={!value || loading}
          className={`h-[58px] rounded-2xl px-10 text-base font-bold text-white shadow-[0_4px_16px_rgba(59,91,219,0.25)] transition-all duration-200 hover:shadow-[0_6px_20px_rgba(59,91,219,0.35)] disabled:cursor-not-allowed disabled:shadow-none sm:h-[68px] sm:rounded-l-none sm:rounded-r-2xl ${
            loading
              ? "cursor-not-allowed bg-[#6B84E8]"
              : !value
                ? "bg-[#94A3B8]"
                : "bg-primary hover:bg-primary-dark"
          }`}
          style={{ letterSpacing: "0.01em" }}
        >
          {loading ? "Verifying..." : "Verify"}
        </button>
      </div>

      {showError && (
        <p className="mt-2 text-[13px] text-status-rejected">
          Please enter a valid credential format: IRN-XXXX-XXXX-XXXX, BRN-XXXX-XXXX-XXXX, or
          TMV-XXXX-XXXX-XXXX
        </p>
      )}
    </form>
  );
}
