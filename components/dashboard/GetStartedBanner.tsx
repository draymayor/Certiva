import Link from "next/link";

export function GetStartedBanner() {
  return (
    <div
      className="mt-10 flex flex-col items-start gap-6 rounded-[20px] p-10 sm:p-12 lg:flex-row lg:items-center lg:justify-between"
      style={{ background: "linear-gradient(135deg, #3B5BDB, #4F6FE8)" }}
    >
      <div>
        <h3 className="text-2xl font-bold text-white" style={{ letterSpacing: "-0.01em" }}>
          Start your verification journey
        </h3>
        <p className="mt-2 max-w-[400px] text-[15px] leading-[1.6] text-white/75">
          Your Certiva credential is your universal proof of legitimacy. Verify once and use it
          everywhere.
        </p>
      </div>

      <Link
        href="/apply/irn"
        className="w-full shrink-0 rounded-button bg-white px-7 py-3.5 text-center text-[15px] font-semibold text-primary sm:w-auto"
      >
        Apply for IRN →
      </Link>
    </div>
  );
}
