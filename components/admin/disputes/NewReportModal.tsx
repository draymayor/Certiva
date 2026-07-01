"use client";

import { useRef, useState, useTransition } from "react";

import { logFraudReport, type LogReportInput } from "@/app/(admin)/admin/disputes/actions";

type Severity = "low" | "medium" | "high";
type TabKey = 1 | 2;

type Tab1Values = { reportType: string; details: string; severity: Severity };
type Tab2Values = { email: string; applicationId: string; credentialNumber: string };

type Tab1Errors = Partial<Record<"reportType" | "details", string>>;
type Tab2Errors = Partial<Record<"email" | "applicationId" | "credentialNumber", string>>;

type LookupResult = { found: boolean; full_name?: string | null; role?: string | null } | null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CREDENTIAL_REGEX = /^(IRN|BRN|TMV)-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

const REPORT_TYPES: { value: string; label: string }[] = [
  { value: "fraudulent_id", label: "Fraudulent Identity Documents" },
  { value: "fake_business", label: "Fake Business Registration" },
  { value: "stolen_identity", label: "Stolen Identity" },
  { value: "duplicate_account", label: "Duplicate Account" },
  { value: "suspicious_application", label: "Suspicious Application Activity" },
  { value: "credential_misuse", label: "Credential Misuse" },
  { value: "other", label: "Other" },
];

const SEVERITY_PILL: Record<Severity, { selectedBg: string; selectedColor: string; border: string }> = {
  low: { selectedBg: "#EEF2FF", selectedColor: "#3B5BDB", border: "#3B5BDB" },
  medium: { selectedBg: "#FEF3C7", selectedColor: "#D97706", border: "#F59E0B" },
  high: { selectedBg: "#FEF2F2", selectedColor: "#EF4444", border: "#EF4444" },
};

const INITIAL_TAB1: Tab1Values = { reportType: "", details: "", severity: "medium" };
const INITIAL_TAB2: Tab2Values = { email: "", applicationId: "", credentialNumber: "" };

function fieldClasses(hasError: boolean): string {
  return `h-12 w-full rounded-[10px] border-[1.5px] px-4 text-[14px] text-[#1E293B] outline-none transition-colors duration-150 focus:border-[#3B5BDB] focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)] ${
    hasError ? "border-[#EF4444]" : "border-[#E2E8F0]"
  }`;
}

export function NewReportModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<TabKey>(1);

  const [tab1, setTab1] = useState<Tab1Values>(INITIAL_TAB1);
  const [tab2, setTab2] = useState<Tab2Values>(INITIAL_TAB2);
  const [tab1Errors, setTab1Errors] = useState<Tab1Errors>({});
  const [tab2Errors, setTab2Errors] = useState<Tab2Errors>({});
  const [lookupResult, setLookupResult] = useState<LookupResult>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const bodyRef = useRef<HTMLDivElement>(null);

  function validateTab1(): Tab1Errors {
    const errors: Tab1Errors = {};
    if (!tab1.reportType) {
      errors.reportType = "Please select a report type";
    }
    if (tab1.details.trim().length < 30) {
      errors.details = "Please describe the report in at least 30 characters";
    }
    return errors;
  }

  function validateTab2(): Tab2Errors {
    const errors: Tab2Errors = {};
    const email = tab2.email.trim();
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address";
    }
    if (!tab2.applicationId.trim()) {
      errors.applicationId = "Please enter an application ID";
    }
    const credential = tab2.credentialNumber.trim().toUpperCase();
    if (!credential || !CREDENTIAL_REGEX.test(credential)) {
      errors.credentialNumber = "Enter a valid credential number in the format IRN-XXXX-XXXX-XXXX";
    }
    return errors;
  }

  function goToTab2() {
    const errors = validateTab1();
    if (Object.keys(errors).length > 0) {
      setTab1Errors(errors);
      bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setTab1Errors({});
    setActiveTab(2);
  }

  function goToTab1() {
    setActiveTab(1);
  }

  async function handleEmailBlur() {
    const email = tab2.email.trim();
    if (!email) {
      setLookupResult(null);
      return;
    }
    try {
      const res = await fetch(`/api/admin/lookup-user?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      setLookupResult(data);
    } catch {
      setLookupResult(null);
    }
  }

  function resetForm() {
    setActiveTab(1);
    setTab1(INITIAL_TAB1);
    setTab2(INITIAL_TAB2);
    setTab1Errors({});
    setTab2Errors({});
    setLookupResult(null);
    setSubmitError(null);
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleSubmit() {
    const errors = validateTab2();
    if (Object.keys(errors).length > 0) {
      setTab2Errors(errors);
      return;
    }
    setTab2Errors({});
    setSubmitError(null);

    const input: LogReportInput = {
      reportType: tab1.reportType,
      userEmail: tab2.email.trim(),
      applicationId: tab2.applicationId.trim(),
      credentialNumber: tab2.credentialNumber.trim().toUpperCase(),
      details: tab1.details.trim(),
      severity: tab1.severity,
    };

    startTransition(async () => {
      const result = await logFraudReport(input);
      if (!result.success) {
        setSubmitError(result.error);
        return;
      }
      resetForm();
      onSuccess();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="flex w-full max-w-[500px] flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
        style={{ maxHeight: "90vh" }}
      >
        {/* Fixed header */}
        <div className="shrink-0 px-7 pt-6">
          <h2 className="text-[20px] font-bold text-[#1E293B]">Log Fraud Report</h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Create an internal fraud record visible only to admin staff.
          </p>

          <div className="mt-4 flex gap-1 rounded-[10px] bg-[#F8FAFF] p-1">
            <button
              type="button"
              onClick={goToTab1}
              className="flex-1 rounded-[8px] py-[9px] text-center text-[13px] transition-all duration-150"
              style={{
                backgroundColor: activeTab === 1 ? "#FFFFFF" : "transparent",
                color: activeTab === 1 ? "#1E293B" : "#94A3B8",
                fontWeight: activeTab === 1 ? 600 : 500,
                boxShadow: activeTab === 1 ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
              }}
            >
              Report Details
            </button>
            <button
              type="button"
              onClick={goToTab2}
              className="flex-1 rounded-[8px] py-[9px] text-center text-[13px] transition-all duration-150"
              style={{
                backgroundColor: activeTab === 2 ? "#FFFFFF" : "transparent",
                color: activeTab === 2 ? "#1E293B" : "#94A3B8",
                fontWeight: activeTab === 2 ? 600 : 500,
                boxShadow: activeTab === 2 ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
              }}
            >
              Link to Record
            </button>
          </div>

          <div className="mt-3 flex gap-1">
            <span className="h-[3px] flex-1 rounded-badge bg-[#3B5BDB]" />
            <span
              className="h-[3px] flex-1 rounded-badge"
              style={{ backgroundColor: activeTab === 2 ? "#3B5BDB" : "#E2E8F0" }}
            />
          </div>

          <div className="mt-4 border-t border-[#F1F5F9]" />
        </div>

        {/* Scrollable body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-7 py-5">
          {activeTab === 1 ? (
            <div className="flex flex-col gap-5">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">Report Type</label>
                <select
                  value={tab1.reportType}
                  onChange={(e) => {
                    setTab1((prev) => ({ ...prev, reportType: e.target.value }));
                    setTab1Errors((prev) => ({ ...prev, reportType: undefined }));
                  }}
                  className={`${fieldClasses(!!tab1Errors.reportType)} appearance-none bg-white`}
                >
                  <option value="" disabled>
                    Select report type
                  </option>
                  {REPORT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                {tab1Errors.reportType && (
                  <p className="mt-[5px] text-[12px] text-[#EF4444]">{tab1Errors.reportType}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">Report Details</label>
                <textarea
                  rows={5}
                  value={tab1.details}
                  onChange={(e) => {
                    setTab1((prev) => ({ ...prev, details: e.target.value }));
                    setTab1Errors((prev) => ({ ...prev, details: undefined }));
                  }}
                  placeholder="Describe the suspicious activity or fraud in detail. Include any evidence or observations..."
                  className={`${fieldClasses(!!tab1Errors.details)} h-auto resize-y py-3`}
                />
                {tab1Errors.details && (
                  <p className="mt-[5px] text-[12px] text-[#EF4444]">{tab1Errors.details}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">Severity</label>
                <div className="flex gap-2">
                  {(["low", "medium", "high"] as Severity[]).map((level) => {
                    const selected = tab1.severity === level;
                    const style = SEVERITY_PILL[level];
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setTab1((prev) => ({ ...prev, severity: level }))}
                        className="flex-1 rounded-badge px-3 py-[9px] text-center text-[13px] font-medium capitalize transition-colors duration-150 sm:text-[13px]"
                        style={{
                          backgroundColor: selected ? style.selectedBg : "#FFFFFF",
                          color: selected ? style.selectedColor : "#475569",
                          border: `1.5px solid ${selected ? style.border : "#E2E8F0"}`,
                        }}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">User Email</label>
                <input
                  type="email"
                  value={tab2.email}
                  onChange={(e) => {
                    setTab2((prev) => ({ ...prev, email: e.target.value }));
                    setLookupResult(null);
                    setTab2Errors((prev) => ({ ...prev, email: undefined }));
                  }}
                  onBlur={handleEmailBlur}
                  placeholder="Email of the user being reported"
                  className={fieldClasses(!!tab2Errors.email)}
                />
                {lookupResult?.found && (
                  <div className="mt-1.5 rounded-[8px] border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5">
                    <p className="text-[13px] font-semibold text-[#059669]">
                      ✓ {lookupResult.full_name || "Unnamed user"}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#64748B]">{lookupResult.role || "user"} account</p>
                  </div>
                )}
                {lookupResult && !lookupResult.found && (
                  <p className="mt-[5px] text-[12px] text-[#EF4444]">
                    No Certiva account found with this email.
                  </p>
                )}
                {tab2Errors.email && <p className="mt-[5px] text-[12px] text-[#EF4444]">{tab2Errors.email}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">Application ID</label>
                <input
                  type="text"
                  value={tab2.applicationId}
                  onChange={(e) => {
                    setTab2((prev) => ({ ...prev, applicationId: e.target.value }));
                    setTab2Errors((prev) => ({ ...prev, applicationId: undefined }));
                  }}
                  placeholder="Paste the application UUID"
                  className={`${fieldClasses(!!tab2Errors.applicationId)} font-mono text-[13px]`}
                />
                <p className="mt-[5px] text-[12px] text-[#94A3B8]">
                  Find this in the URL when viewing an application: /admin/applications/[id]
                </p>
                {tab2Errors.applicationId && (
                  <p className="mt-[5px] text-[12px] text-[#EF4444]">{tab2Errors.applicationId}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#475569]">Credential Number</label>
                <input
                  type="text"
                  value={tab2.credentialNumber}
                  onChange={(e) => {
                    setTab2((prev) => ({ ...prev, credentialNumber: e.target.value.toUpperCase() }));
                    setTab2Errors((prev) => ({ ...prev, credentialNumber: undefined }));
                  }}
                  placeholder="e.g. IRN-X7K4-M9P2-Q8L1"
                  className={`${fieldClasses(!!tab2Errors.credentialNumber)} font-mono text-[13px] uppercase`}
                />
                {tab2Errors.credentialNumber && (
                  <p className="mt-[5px] text-[12px] text-[#EF4444]">{tab2Errors.credentialNumber}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Fixed footer */}
        <div className="shrink-0 border-t border-[#F1F5F9] px-7 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[13px] text-[#94A3B8]">Step {activeTab}/2 of 2</span>
            <div className="flex gap-2.5">
              {activeTab === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-[8px] border-[1.5px] border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={goToTab2}
                    className="rounded-[8px] bg-[#3B5BDB] px-5 py-2.5 text-[14px] font-semibold text-white"
                  >
                    Next: Link to Record →
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={goToTab1}
                    className="rounded-[8px] border-[1.5px] border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] text-[#475569]"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleSubmit}
                    className="rounded-[8px] bg-[#3B5BDB] px-5 py-2.5 text-[14px] font-semibold text-white disabled:opacity-60"
                  >
                    {isPending ? "Logging..." : "Log Report"}
                  </button>
                </>
              )}
            </div>
          </div>
          {submitError && <p className="mt-2 text-[13px] text-[#EF4444]">{submitError}</p>}
        </div>
      </div>
    </div>
  );
}
