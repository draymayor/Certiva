const PRICES = [
  {
    code: "IRN",
    name: "Identity Reference Number",
    price: "$49",
    classes: "bg-primary-light text-primary",
  },
  {
    code: "BRN",
    name: "Business Reference Number",
    price: "$99",
    classes: "bg-status-verified-bg text-status-verified",
  },
  {
    code: "TMV",
    name: "Trusted Merchant Verification",
    price: "$119",
    classes: "bg-status-pending-bg text-status-pending",
  },
];

export function PricingReminder() {
  return (
    <div className="rounded-card border border-border bg-section-alt px-7 py-7 sm:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">
            One-Time Pricing
          </p>
          <h3 className="mt-2 text-lg font-bold text-heading">No subscriptions. Ever.</h3>
          <p className="mt-2 text-sm leading-[1.7] text-[#64748B]">
            Certiva credentials are a one-time investment. Pay once, stay verified permanently.
            No annual renewals, no recurring charges, no surprises.
          </p>
        </div>

        <div>
          <div className="flex flex-col gap-3">
            {PRICES.map((item) => (
              <div
                key={item.code}
                className="flex items-center justify-between rounded-[10px] border border-border bg-white px-4 py-3"
              >
                <div className="flex items-center">
                  <span
                    className={`rounded-badge px-2.5 py-[3px] text-[11px] font-bold ${item.classes}`}
                  >
                    {item.code}
                  </span>
                  <span className="ml-2.5 text-[13px] text-body">{item.name}</span>
                </div>
                <span className="text-[15px] font-bold text-heading">{item.price}</span>
              </div>
            ))}
          </div>

          <p className="mt-3 text-center text-xs text-[#94A3B8]">
            All prices in USD · One-time payment · No refunds
          </p>
        </div>
      </div>
    </div>
  );
}
