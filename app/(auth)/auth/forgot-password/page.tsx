import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { RegisterHero } from "@/components/auth/RegisterHero";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-section-alt lg:bg-surface-white">
      <div className="hidden h-2 w-full bg-primary sm:block lg:hidden" />

      <div className="flex min-h-screen flex-col lg:w-[45vw] lg:flex-row">
        <div className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-12">
          <ForgotPasswordForm />
        </div>
      </div>

      <RegisterHero />
    </div>
  );
}
