import Link from "next/link";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-[480px] rounded-card border border-border bg-surface-white p-12 text-center">
      <h1 className="text-2xl font-bold text-heading">{title}</h1>
      <p className="mt-2 text-[15px] text-[#64748B]">This page is coming soon.</p>
      <Link href="/dashboard" className="mt-6 inline-block text-sm font-medium text-primary">
        ← Back to Overview
      </Link>
    </div>
  );
}
