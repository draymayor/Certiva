import { Suspense } from "react";

import { IrnWizardClient } from "@/components/apply/IrnWizardClient";

export default function IrnApplyPage() {
  return (
    <Suspense fallback={null}>
      <IrnWizardClient />
    </Suspense>
  );
}
