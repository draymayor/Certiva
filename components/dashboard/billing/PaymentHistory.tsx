import {
  CREDENTIAL_BADGE_CLASSES,
  applicationStatusShortLabel,
  formatShortDate,
  formatUSD,
  paymentStatusPill,
} from "@/lib/dashboard";

export type BillingApplication = {
  id: string;
  type: string;
  status: string;
  payment_status: string;
  payment_amount: number | null;
  payment_reference: string | null;
  created_at: string;
  submitted_at: string | null;
};

const COLUMNS = [
  { label: "CREDENTIAL", width: "20%" },
  { label: "AMOUNT", width: "15%" },
  { label: "STATUS", width: "20%" },
  { label: "PAYMENT REF", width: "25%" },
  { label: "DATE", width: "20%" },
];

function CredentialCell({ application }: { application: BillingApplication }) {
  return (
    <div>
      <span
        className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-[11px] font-bold ${
          CREDENTIAL_BADGE_CLASSES[application.type.toLowerCase()] ??
          "bg-[#F3F4F6] text-[#374151]"
        }`}
      >
        {application.type.toUpperCase()}
      </span>
      <p className="mt-1 text-xs text-[#94A3B8]">
        {applicationStatusShortLabel(application.status)}
      </p>
    </div>
  );
}

export function PaymentHistory({ applications }: { applications: BillingApplication[] }) {
  if (applications.length === 0) {
    return (
      <div className="overflow-hidden rounded-card border border-border bg-surface-white">
        <div className="px-8 py-16 text-center">
          <span className="block text-[64px] font-bold leading-none text-[#F1F5F9]">0</span>
          <h3 className="mt-2 text-lg font-bold text-heading">No payments yet</h3>
          <p className="mx-auto mt-2 max-w-[320px] text-sm leading-[1.6] text-[#64748B]">
            Your payment history will appear here once you apply for a Certiva credential.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto rounded-card border border-border bg-surface-white md:block">
        <div className="min-w-[600px]">
          <div className="flex border-b border-border bg-section-alt px-6 py-3">
            {COLUMNS.map((col) => (
              <span
                key={col.label}
                style={{ width: col.width }}
                className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]"
              >
                {col.label}
              </span>
            ))}
          </div>

          {applications.map((app, i) => {
            const payment = paymentStatusPill(app.payment_status);
            return (
              <div
                key={app.id}
                className={`flex items-center px-6 py-[18px] transition-colors duration-150 hover:bg-[#FAFAFA] ${
                  i !== applications.length - 1 ? "border-b border-[#F8FAFF]" : ""
                }`}
              >
                <div style={{ width: COLUMNS[0].width }} className="shrink-0">
                  <CredentialCell application={app} />
                </div>
                <div style={{ width: COLUMNS[1].width }} className="shrink-0">
                  {app.payment_amount !== null ? (
                    <span className="text-[15px] font-semibold text-heading">
                      {formatUSD(app.payment_amount)}
                    </span>
                  ) : (
                    <span className="text-[15px] text-[#94A3B8]">$0</span>
                  )}
                </div>
                <div style={{ width: COLUMNS[2].width }} className="shrink-0">
                  <span
                    className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-xs font-semibold ${payment.classes}`}
                  >
                    {payment.symbol} {payment.label}
                  </span>
                </div>
                <div style={{ width: COLUMNS[3].width }} className="shrink-0 truncate pr-4">
                  {app.payment_reference ? (
                    <span
                      title={app.payment_reference}
                      className="block truncate font-mono text-[13px] text-[#64748B]"
                    >
                      {app.payment_reference}
                    </span>
                  ) : (
                    <span className="text-[13px] text-[#94A3B8]">-</span>
                  )}
                </div>
                <div style={{ width: COLUMNS[4].width }} className="shrink-0">
                  <span className="text-[13px] text-[#64748B]">
                    {formatShortDate(app.created_at)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile stacked cards */}
      <div className="flex flex-col gap-2 md:hidden">
        {applications.map((app) => {
          const payment = paymentStatusPill(app.payment_status);
          return (
            <div
              key={app.id}
              className="rounded-[12px] border border-border bg-surface-white px-5 py-4"
            >
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#94A3B8]">
                    Credential
                  </p>
                  <div className="mt-1">
                    <CredentialCell application={app} />
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#94A3B8]">
                    Amount
                  </p>
                  <p className="mt-1 text-sm text-heading">
                    {app.payment_amount !== null ? formatUSD(app.payment_amount) : "$0"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#94A3B8]">
                    Status
                  </p>
                  <span
                    className={`mt-1 inline-flex w-fit rounded-badge px-2.5 py-1 text-xs font-semibold ${payment.classes}`}
                  >
                    {payment.symbol} {payment.label}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#94A3B8]">
                    Payment Ref
                  </p>
                  <p className="mt-1 truncate font-mono text-sm text-heading">
                    {app.payment_reference ?? "-"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#94A3B8]">
                    Date
                  </p>
                  <p className="mt-1 text-sm text-heading">{formatShortDate(app.created_at)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
