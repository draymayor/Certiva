import Link from "next/link";

import { Button } from "@/components/ui/button";

export function InlineCTA() {
  return (
    <div className="my-10 rounded-card border border-primary/20 bg-primary-light p-6">
      <p className="text-base font-bold text-heading">Ready to get verified?</p>
      <p className="mt-1 text-sm text-body">
        Get your Certiva credential today — one-time payment, valid forever.
      </p>
      <Link href="/auth/register" className="mt-4 inline-block">
        <Button size="sm" className="h-auto px-6 py-3.5 text-sm">
          Get Started →
        </Button>
      </Link>
    </div>
  );
}
