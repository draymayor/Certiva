"use client";

import { useState, useTransition } from "react";

import { addAdminByEmail } from "@/app/(admin)/admin/settings/actions";

type AdminRole = "admin" | "super_admin";

type LookupState =
  | { status: "idle" }
  | { status: "found"; fullName: string; role: string }
  | { status: "not_found" }
  | { status: "already_admin"; fullName: string };

export function AddAdminModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (fullName: string, role: AdminRole) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [lookup, setLookup] = useState<LookupState>({ status: "idle" });
  const [error, setError] = useState<string | null>(null);

  async function handleEmailBlur() {
    const trimmed = email.trim();
    if (!trimmed) {
      setLookup({ status: "idle" });
      return;
    }
    try {
      const res = await fetch(`/api/admin/lookup-user?email=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!data.found) {
        setLookup({ status: "not_found" });
        return;
      }
      const fullName = data.full_name || "Unnamed user";
      if (data.role === "admin" || data.role === "super_admin") {
        setLookup({ status: "already_admin", fullName });
        return;
      }
      setLookup({ status: "found", fullName, role: data.role ?? "user" });
    } catch {
      setLookup({ status: "idle" });
    }
  }

  const canSubmit = lookup.status === "found" && !isPending;

  function handleSubmit() {
    if (lookup.status !== "found") {
      setError("Please enter the email of an existing Certiva user who is not already an admin.");
      return;
    }
    setError(null);

    startTransition(async () => {
      const result = await addAdminByEmail(email.trim(), role);
      if (!result.success) {
        setError(result.error);
        return;
      }
      onSuccess(result.fullName, role);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 px-4 py-6">
      <div className="my-auto w-[90%] max-w-[460px] rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8">
        <h2 className="text-[20px] font-bold text-[#1E293B]">Add Admin Account</h2>
        <p className="mt-2 text-[14px] leading-[1.5] text-[#64748B]">
          The user must already have a Certiva account. Enter their email to promote them to admin.
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#334155]">User Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setLookup({ status: "idle" });
              }}
              onBlur={handleEmailBlur}
              placeholder="Email of existing Certiva user"
              className="h-12 w-full rounded-[8px] border-[1.5px] border-[#E2E8F0] px-3.5 text-[15px] text-[#1E293B] outline-none focus:border-[#3B5BDB]"
            />

            {lookup.status === "found" && (
              <div className="mt-2 rounded-[8px] border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5">
                <p className="text-[13px] font-medium text-[#059669]">✓ Found: {lookup.fullName}</p>
                <p className="mt-0.5 text-[12px] text-[#64748B]">Current role: {lookup.role}</p>
              </div>
            )}
            {lookup.status === "not_found" && (
              <p className="mt-1.5 text-[13px] text-[#EF4444]">
                No Certiva account found with this email.
              </p>
            )}
            {lookup.status === "already_admin" && (
              <p className="mt-1.5 text-[13px] text-[#D97706]">This user is already an admin.</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#334155]">Assign Role</label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRole("admin")}
                className="rounded-badge px-6 py-2.5 text-[14px] font-medium transition-colors duration-150"
                style={{
                  backgroundColor: role === "admin" ? "#EEF2FF" : "#FFFFFF",
                  color: role === "admin" ? "#3B5BDB" : "#475569",
                  border: `1.5px solid ${role === "admin" ? "#3B5BDB" : "#E2E8F0"}`,
                }}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => setRole("super_admin")}
                className="rounded-badge px-6 py-2.5 text-[14px] font-medium transition-colors duration-150"
                style={{
                  backgroundColor: role === "super_admin" ? "rgba(124,58,237,0.1)" : "#FFFFFF",
                  color: role === "super_admin" ? "#7C3AED" : "#475569",
                  border: `1.5px solid ${role === "super_admin" ? "#7C3AED" : "#E2E8F0"}`,
                }}
              >
                Super Admin
              </button>
            </div>
            {role === "super_admin" && (
              <p className="mt-1.5 text-[12px] text-[#94A3B8]">
                Super admins have full platform control including adding and removing other admins.
              </p>
            )}
          </div>
        </div>

        {error && <p className="mt-4 text-[13px] text-[#EF4444]">{error}</p>}

        <div className="mt-6 flex justify-end gap-3 border-t border-[#F1F5F9] pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[8px] border-[1.5px] border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="rounded-[8px] bg-[#3B5BDB] px-5 py-2.5 text-[14px] font-bold text-white disabled:opacity-60"
          >
            {isPending ? "Adding..." : "Add Admin"}
          </button>
        </div>
      </div>
    </div>
  );
}
