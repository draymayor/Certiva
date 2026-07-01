"use client";

import { useState } from "react";
import Link from "next/link";

import { FORMS, type ReasonId } from "@/components/contact/contact-data";
import { submitContactForm } from "@/app/(public)/contact/actions";

const inputClasses =
  "w-full rounded-input border-[1.5px] border-border bg-white px-4 py-3 text-[15px] text-heading outline-none transition-colors placeholder:text-[#CBD5E1] focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]";

export function ContactForm({ reason }: { reason: ReasonId }) {
  const form = FORMS[reason];
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    const email = values[form.emailField] || "";
    const fullName = values.fullName || "";
    const subject = values.subject || reason;

    const result = await submitContactForm({ reason, fullName, email, subject, values });

    if (result.success) {
      setStatus("sent");
    } else {
      setStatus("error");
    }
  };

  const reset = () => {
    setValues({});
    setStatus("idle");
  };

  if (status === "sent") {
    const submittedEmail = values[form.emailField] || "your email";
    return (
      <div className="py-8 text-center">
        <p className="text-[48px] font-bold leading-none text-status-verified">✓</p>
        <h3 className="mt-4 text-xl font-bold text-heading">Message Sent</h3>
        <p className="mt-2 text-[15px] text-body">
          Thank you for reaching out. We will get back to you at {submittedEmail} within 24–48
          hours.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 block w-full text-sm font-medium text-primary"
        >
          ← Back to contact form
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="mb-7 text-xl font-bold text-heading">{form.heading}</h2>

      {status === "error" && (
        <div className="mb-5 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3">
          <p className="text-[13px] text-[#DC2626]">
            Failed to send your message. Please try again or email us directly at{" "}
            <a href="mailto:support@certiva.space" className="underline">
              support@certiva.space
            </a>
            .
          </p>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {form.fields.map((field) => (
          <div key={field.name}>
            <label className="mb-1.5 block text-[13px] font-medium text-body">
              {field.label}
              {field.optional && <span className="text-[#94A3B8]"> (optional)</span>}
            </label>

            {field.type === "textarea" ? (
              <textarea
                rows={field.rows || 5}
                placeholder={field.placeholder}
                required={!field.optional}
                value={values[field.name] || ""}
                onChange={(e) => handleChange(field.name, e.target.value)}
                className={inputClasses}
              />
            ) : field.type === "select" ? (
              <div className="relative">
                <select
                  required
                  value={values[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={`${inputClasses} appearance-none pr-10`}
                >
                  {field.options?.map((opt, i) => (
                    <option key={opt} value={i === 0 ? "" : opt} disabled={i === 0}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
                  ∨
                </span>
              </div>
            ) : (
              <input
                type={field.type}
                placeholder={field.placeholder}
                required={!field.optional}
                value={values[field.name] || ""}
                onChange={(e) => handleChange(field.name, e.target.value)}
                className={inputClasses}
              />
            )}
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-7 w-full rounded-button bg-primary px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-70"
      >
        {status === "sending" ? "Sending..." : form.submitLabel}
      </button>

      <p className="mt-3 text-center text-xs text-[#94A3B8]">
        By submitting this form you agree to our{" "}
        <Link href="/privacy" className="text-primary underline">
          Privacy Policy
        </Link>
        . We will only use your information to respond to your inquiry.
      </p>
    </form>
  );
}
