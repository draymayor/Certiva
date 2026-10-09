import { Suspense } from "react";

import { LoginForm } from "@/components/auth/LoginForm";
import { LoginHero } from "@/components/auth/LoginHero";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-surface-white lg:h-screen lg:overflow-hidden">
      <div className="hidden h-2 w-full bg-primary sm:block lg:hidden" />

      <div className="flex min-h-screen flex-col lg:h-screen lg:min-h-0 lg:w-[45vw] lg:flex-row">
        <div className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-6">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>

      <LoginHero />
    </div>
  );
}
