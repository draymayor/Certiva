export function StepIndicator({
  currentStep,
  totalSteps,
  steps,
}: {
  currentStep: number;
  totalSteps: number;
  steps: string[];
}) {
  const visibleSteps = steps.slice(0, totalSteps);
  const desktopProgressPercent =
    totalSteps > 1 ? ((currentStep - 1) / (totalSteps - 1)) * 100 : 0;
  const mobileProgressPercent = (currentStep / totalSteps) * 100;
  const currentLabel = visibleSteps[currentStep - 1] ?? "";

  return (
    <>
      {/* Desktop: circles always sit on one straight line via an absolute
          connector line behind a flex row that never wraps (flex: none per item). */}
      <div className="hidden sm:block" style={{ position: "relative", width: "100%", marginBottom: 40 }}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            right: 18,
            height: 2,
            backgroundColor: "#E2E8F0",
            zIndex: 0,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            right: 18,
            height: 2,
            zIndex: 1,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${desktopProgressPercent}%`,
              backgroundColor: "#3B5BDB",
              transition: "width 0.4s ease",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            position: "relative",
            zIndex: 2,
            width: "100%",
          }}
        >
          {visibleSteps.map((label, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;

            return (
              <div
                key={label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flex: "none",
                  width: "auto",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: 600,
                    flexShrink: 0,
                    marginBottom: 6,
                    transition: "all 0.3s ease",
                    ...(isCompleted || isCurrent
                      ? {
                          backgroundColor: "#3B5BDB",
                          color: "white",
                          boxShadow: isCurrent ? "0 0 0 4px rgba(59,91,219,0.15)" : undefined,
                        }
                      : { backgroundColor: "white", border: "2px solid #E2E8F0", color: "#94A3B8" }),
                  }}
                >
                  {isCompleted ? <span style={{ fontSize: 12, fontWeight: 700 }}>✓</span> : stepNumber}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    textAlign: "center",
                    whiteSpace: "nowrap",
                    maxWidth: 64,
                    lineHeight: 1.3,
                    color: isCompleted || isCurrent ? "#1E293B" : "#94A3B8",
                    fontWeight: isCompleted || isCurrent ? 600 : 400,
                    transition: "color 0.3s ease",
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile: compact "Step X of Y" + progress bar instead of cramming
          circles for every step into a narrow viewport. */}
      <div
        className="block sm:hidden"
        style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28, width: "100%" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#1E293B" }}>
            Step {currentStep} of {totalSteps}
          </span>
          <span style={{ fontSize: 13, fontWeight: 500, color: "#3B5BDB" }}>{currentLabel}</span>
        </div>
        <div style={{ width: "100%", height: 6, borderRadius: 9999, backgroundColor: "#F1F5F9" }}>
          <div
            style={{
              height: "100%",
              borderRadius: 9999,
              backgroundColor: "#3B5BDB",
              width: `${mobileProgressPercent}%`,
              transition: "width 0.4s ease",
            }}
          />
        </div>
      </div>
    </>
  );
}
