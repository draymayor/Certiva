import type { CSSProperties } from "react";

import { CREDENTIAL_COLORS } from "@/lib/dashboard";

type StepState = "active" | "pending" | "not_started";

const STEPS: { code: "irn" | "brn" | "tmv"; label: string; letter: string }[] = [
  { code: "irn", label: "IRN", letter: "I" },
  { code: "brn", label: "BRN", letter: "B" },
  { code: "tmv", label: "TMV", letter: "T" },
];

const CIRCLE_SIZE = 36;

function StepCircle({ state, code, letter }: { state: StepState; code: string; letter: string }) {
  const color = CREDENTIAL_COLORS[code];

  const baseStyle: CSSProperties = {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
  };

  if (state === "active") {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-badge"
        style={{ ...baseStyle, backgroundColor: color }}
      >
        <span className="text-[16px] font-bold leading-none text-white">✓</span>
      </div>
    );
  }

  if (state === "pending") {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-badge bg-white"
        style={{ ...baseStyle, border: `2px dashed ${color}` }}
      >
        <span className="text-[14px] font-bold leading-none" style={{ color }}>
          {letter}
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-badge bg-section-alt"
      style={{ ...baseStyle, border: "2px solid #E2E8F0" }}
    >
      <span className="text-[14px] font-bold leading-none text-[#CBD5E1]">{letter}</span>
    </div>
  );
}

export function ProgressTracker({
  states,
}: {
  states: Record<"irn" | "brn" | "tmv", StepState>;
}) {
  const verifiedCount = Object.values(states).filter((s) => s === "active").length;
  const verificationPercent = Math.round((verifiedCount / 3) * 100);

  const line1Active = states.brn === "active" || states.brn === "pending";
  const line2Active = states.tmv === "active" || states.tmv === "pending";

  return (
    <div className="mb-10 rounded-card border border-border bg-surface-white px-6 py-7 sm:px-8">
      <h2 className="mb-6 text-base font-bold text-heading">Verification Progress</h2>

      {/* Rail: circles + connector lines, all vertically centered together */}
      <div className="flex items-center">
        {STEPS.map((step, index) => (
          <div key={step.code} className="flex flex-1 items-center last:flex-none">
            <StepCircle state={states[step.code]} code={step.code} letter={step.letter} />
            {index < STEPS.length - 1 && (
              <div
                className="mx-2 h-0.5 flex-1"
                style={{
                  backgroundColor:
                    index === 0
                      ? line1Active
                        ? CREDENTIAL_COLORS.brn
                        : "#E2E8F0"
                      : line2Active
                        ? CREDENTIAL_COLORS.tmv
                        : "#E2E8F0",
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Labels: aligned in equal columns under each circle */}
      <div className="mt-3 grid grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.code} className="flex flex-col items-center text-center">
            <span
              className="text-[12px] font-bold sm:text-[13px]"
              style={{
                color:
                  states[step.code] === "active"
                    ? CREDENTIAL_COLORS[step.code]
                    : states[step.code] === "pending"
                      ? "#94A3B8"
                      : "#CBD5E1",
              }}
            >
              {step.label}
            </span>
            <span
              className="mt-0.5 text-[11px] sm:text-[12px]"
              style={{
                color:
                  states[step.code] === "active"
                    ? "#10B981"
                    : states[step.code] === "pending"
                      ? "#F59E0B"
                      : "#CBD5E1",
              }}
            >
              {states[step.code] === "active"
                ? "Verified"
                : states[step.code] === "pending"
                  ? "In Progress"
                  : "Not started"}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#F1F5F9] pt-5">
        <span className="text-sm text-[#64748B]">{verifiedCount} of 3 credentials verified</span>
        <span className="text-sm font-semibold text-primary">{verificationPercent}%</span>
      </div>
      <div className="mt-3 h-1.5 w-full rounded-badge bg-[#F1F5F9]">
        <div
          className="h-1.5 rounded-badge bg-primary transition-[width] duration-[800ms] ease-out"
          style={{ width: `${verificationPercent}%` }}
        />
      </div>
    </div>
  );
}
