import Link from "next/link";

export function AuthHelpLine({ className = "mt-5" }: { className?: string }) {
  return (
    <p className={`${className} text-center text-[13px] text-[#94A3B8]`}>
      Need help?{" "}
      <Link href="/contact" className="underline transition-colors hover:text-primary">
        Contact support
      </Link>
    </p>
  );
}
