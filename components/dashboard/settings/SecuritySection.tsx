"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

const inputBase =
  "h-12 w-full rounded-input border-[1.5px] border-border bg-white px-3.5 pr-16 text-[15px] text-heading outline-none transition-all duration-150 focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]";

function PasswordField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-body">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputBase}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] font-medium text-primary"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export function SecuritySection() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccess(false);
  };

  const handleCancel = () => {
    resetForm();
    setExpanded(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("All fields are required.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const { data: auth } = await supabase.auth.getUser();
    const email = auth.user?.email;

    if (!email) {
      setSaving(false);
      setError("Could not verify your account. Please try again.");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (signInError) {
      setSaving(false);
      setError("Current password is incorrect.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setSaving(false);

    if (updateError) {
      setError("Something went wrong. Please try again.");
      return;
    }

    setSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSignOutAll = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut({ scope: "global" });
    router.push("/auth/login");
  };

  return (
    <div className="overflow-hidden rounded-card border border-border bg-white">
      <div className="border-b border-[#F1F5F9] px-7 py-6">
        <h2 className="text-lg font-bold text-heading">Security</h2>
        <p className="mt-0.5 text-[13px] text-[#94A3B8]">
          Manage your password and account security settings.
        </p>
      </div>

      <div className="flex flex-col px-7">
        <div className="flex flex-col gap-4 border-b border-[#F1F5F9] py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-heading">Change Password</p>
            <p className="mt-0.5 text-[13px] text-[#94A3B8]">Update your account password.</p>
          </div>
          <button
            type="button"
            onClick={() => (expanded ? handleCancel() : setExpanded(true))}
            className="w-fit rounded-input border-[1.5px] border-border bg-white px-4 py-2 text-[13px] font-medium text-body transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            {expanded ? "Close" : "Change Password →"}
          </button>
        </div>

        <div
          className="grid overflow-hidden transition-all duration-300 ease-in-out"
          style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
        >
          <div className="min-h-0 overflow-hidden">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-5">
              <PasswordField
                label="Current Password"
                value={currentPassword}
                onChange={setCurrentPassword}
              />
              <PasswordField
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
              />
              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />

              {error && <p className="text-[13px] text-status-rejected">{error}</p>}
              {success && (
                <p className="text-[13px] text-[#10B981]">Password updated successfully</p>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-input bg-primary px-5 py-2 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-primary-dark disabled:opacity-80"
                >
                  {saving ? "Updating..." : "Update Password"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-input px-5 py-2 text-[13px] font-medium text-[#64748B] transition-colors duration-150 hover:text-heading"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-heading">Active Sessions</p>
            <p className="mt-0.5 text-[13px] text-[#94A3B8]">
              You are currently signed in on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOutAll}
            disabled={signingOut}
            className="w-fit rounded-input border-[1.5px] border-border bg-white px-4 py-2 text-[13px] font-medium text-body transition-colors duration-150 hover:border-primary hover:text-primary disabled:opacity-60"
          >
            {signingOut ? "Signing out..." : "Sign Out All Devices →"}
          </button>
        </div>
      </div>
    </div>
  );
}
