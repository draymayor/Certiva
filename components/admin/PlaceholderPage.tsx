import Link from "next/link";

export function AdminPlaceholderPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-[480px] rounded-card border border-white/[0.06] bg-[#1E293B] p-12 text-center">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      <p className="mt-2 text-[15px] text-[#475569]">This page is coming soon.</p>
      <Link href="/admin" className="mt-6 inline-block text-sm font-medium text-[#93A8F4]">
        ← Back to Admin Overview
      </Link>
    </div>
  );
}
