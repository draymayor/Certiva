import { createClient } from "@/lib/supabase/server";
import { SummaryCards } from "@/components/dashboard/billing/SummaryCards";
import { PaymentHistory, type BillingApplication } from "@/components/dashboard/billing/PaymentHistory";
import { PricingReminder } from "@/components/dashboard/billing/PricingReminder";

export default async function BillingPage() {
  const supabase = createClient();

  let applications: BillingApplication[] = [];

  try {
    const { data: auth } = await supabase.auth.getUser();

    if (auth.user) {
      const { data } = await supabase
        .from("applications")
        .select(
          "id, type, status, payment_status, payment_amount, payment_reference, created_at, submitted_at"
        )
        .eq("user_id", auth.user.id)
        .not("submitted_at", "is", null)
        .order("created_at", { ascending: false });

      applications = data ?? [];
    }
  } catch {
    // Tables may not exist yet — render with empty state defaults.
  }

  const paidApplications = applications.filter((a) => a.payment_status === "paid");
  const totalSpent = paidApplications.reduce((sum, a) => sum + (a.payment_amount ?? 0), 0);
  const activeCredentialsCount = applications.filter((a) => a.status === "approved").length;

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-[28px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
          Billing
        </h1>
        <p className="mt-1 text-[15px] text-[#64748B]">
          Your payment history and billing information.
        </p>
      </div>

      <SummaryCards
        totalSpent={totalSpent}
        paymentsCount={paidApplications.length}
        activeCredentialsCount={activeCredentialsCount}
      />

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-heading">Payment History</h2>
          {applications.length > 0 && (
            <span className="text-sm text-[#94A3B8]">
              {applications.length} transaction{applications.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <PaymentHistory applications={applications} />
      </section>

      <div className="mt-10">
        <PricingReminder />
      </div>
    </div>
  );
}
