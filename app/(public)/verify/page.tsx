import { Suspense } from "react";

import { VerifyClient } from "@/components/verify/VerifyClient";

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyClient />
    </Suspense>
  );
}
