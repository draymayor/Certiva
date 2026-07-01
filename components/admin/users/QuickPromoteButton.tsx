"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { changeUserRole } from "@/app/(admin)/admin/users/actions";

export function QuickPromoteButton({ userId }: { userId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    startTransition(async () => {
      const result = await changeUserRole(userId, "admin");
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        disabled={isPending}
        onClick={handleClick}
        className="rounded-[6px] border-[1.5px] border-[#E2E8F0] px-2.5 py-1 text-[11px] font-medium text-[#475569] transition-colors duration-150 hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-60"
      >
        {isPending ? "Promoting…" : "Make Admin"}
      </button>
      {error && (
        <span className="absolute right-0 top-full z-30 mt-1 whitespace-nowrap text-[11px] text-[#EF4444]">
          {error}
        </span>
      )}
    </span>
  );
}
