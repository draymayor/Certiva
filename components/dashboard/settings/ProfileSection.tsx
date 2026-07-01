"use client";

import { useState } from "react";

import { COUNTRIES } from "@/lib/countries";
import { updateProfile } from "@/app/(dashboard)/dashboard/settings/actions";

const inputBase =
  "h-12 w-full rounded-input border-[1.5px] border-border bg-white px-3.5 text-[15px] text-heading outline-none transition-all duration-150 focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]";

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-[13px] font-medium text-body">{children}</label>;
}

export function ProfileSection({
  userId,
  email,
  initialFullName,
  initialPhone,
  initialCountry,
  initialDateOfBirth,
}: {
  userId: string;
  email: string;
  initialFullName: string;
  initialPhone: string;
  initialCountry: string;
  initialDateOfBirth: string;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [country, setCountry] = useState(initialCountry);
  const [dateOfBirth, setDateOfBirth] = useState(initialDateOfBirth);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setSuccess(false);

    if (!fullName.trim()) {
      setFieldError("Full name is required.");
      return;
    }
    setFieldError(null);

    setSaving(true);
    const result = await updateProfile({
      userId,
      fullName: fullName.trim(),
      phone: phone.trim(),
      country,
      dateOfBirth,
    });
    setSaving(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } else {
      setError(true);
    }
  };

  return (
    <div className="overflow-hidden rounded-card border border-border bg-white">
      <div className="border-b border-[#F1F5F9] px-7 py-6">
        <h2 className="text-lg font-bold text-heading">Profile Information</h2>
        <p className="mt-0.5 text-[13px] text-[#94A3B8]">
          Update your personal details associated with your Certiva account.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-5 px-7 py-7">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label>Full Name</Label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className={inputBase}
              />
            </div>
            <div>
              <Label>Email Address</Label>
              <input
                type="email"
                value={email}
                readOnly
                className={`${inputBase} cursor-not-allowed bg-section-alt text-[#94A3B8]`}
              />
              <p className="mt-1.5 text-xs text-[#94A3B8]">
                Email cannot be changed here. Contact support to update your email address.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label>Phone Number</Label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 234 567 8900"
                className={inputBase}
              />
            </div>
            <div>
              <Label>Country</Label>
              <div className="relative">
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`${inputBase} appearance-none pr-10`}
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
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#94A3B8]">
                  ∨
                </span>
              </div>
            </div>
          </div>

          <div>
            <Label>Date of Birth</Label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className={`${inputBase} sm:max-w-[260px]`}
            />
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Used for identity verification purposes only.
            </p>
          </div>

          {fieldError && <p className="text-[13px] text-status-rejected">{fieldError}</p>}
        </div>

        <div className="flex flex-col gap-3 border-t border-[#F1F5F9] bg-warm-white px-7 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {success && (
              <p className="text-sm text-[#10B981]">✓ Profile updated successfully</p>
            )}
            {error && (
              <p className="text-sm text-status-rejected">
                Something went wrong. Please try again.
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-input bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-dark disabled:opacity-80 sm:w-auto"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
