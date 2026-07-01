const SHOWN = [
  "Credential number",
  "Credential type (IRN / BRN / TMV)",
  "Credential holder's full name",
  "Verification status",
  "Issue date and validity period",
];

const HIDDEN = [
  "Email address",
  "Phone number",
  "Identity documents",
  "Business address",
  "Bank details",
  "Any private application data",
];

export function PrivacyExplainer() {
  return (
    <div className="mx-auto mt-16 max-w-[720px] rounded-[20px] bg-section-alt p-8 sm:p-12">
      <h2 className="text-center text-[28px] font-bold text-heading">
        What This Search Reveals and Protects
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.06em] text-status-verified">
            What is shown
          </p>
          <div className="flex flex-col gap-2.5">
            {SHOWN.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <span className="font-bold text-status-verified">✓</span>
                <span className="text-sm text-body">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.06em] text-status-rejected">
            What is never shown
          </p>
          <div className="flex flex-col gap-2.5">
            {HIDDEN.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <span className="font-bold text-status-rejected">✗</span>
                <span className="text-sm text-body">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
