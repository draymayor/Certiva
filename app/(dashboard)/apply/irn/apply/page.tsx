import { Suspense } from "react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { IrnWizardClient } from "@/components/apply/IrnWizardClient";

export default async function IrnApplyPage() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/auth/login");
  }

  const { data: paidDraft } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", auth.user!.id)
    .eq("type", "irn")
    .eq("payment_status", "paid")
    .is("submitted_at", null)
    .limit(1)
    .maybeSingle();

  if (!paidDraft) {
    redirect("/apply/irn");
  }

  return (
    <Suspense fallback={null}>
      <IrnWizardClient />
    </Suspense>
  );
}
