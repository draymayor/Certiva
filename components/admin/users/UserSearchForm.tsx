"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function UserSearchForm({ role, search }: { role?: string; search?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(search ?? "");

  useEffect(() => {
    setValue(search ?? "");
  }, [search]);

  function buildUrl(term: string): string {
    const qs = new URLSearchParams();
    if (role) qs.set("role", role);
    if (term) qs.set("search", term);
    const query = qs.toString();
    return query ? `/admin/users?${query}` : "/admin/users";
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (value.trim() !== (search ?? "")) {
        router.push(buildUrl(value.trim()));
      }
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(buildUrl(value.trim()));
  }

  return (
    <div className="flex flex-1 flex-wrap items-center gap-3">
      <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-3" method="GET" action="/admin/users">
        {role && <input type="hidden" name="role" value={role} />}
        <input
          type="text"
          name="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search by name or email..."
          className="h-11 min-w-0 flex-1 rounded-input border-[1.5px] border-[#E2E8F0] px-4 text-[14px] text-[#1E293B] outline-none transition-shadow duration-150 focus:border-[#3B5BDB] focus:shadow-[0_0_0_3px_rgba(59,91,219,0.08)]"
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-input bg-[#3B5BDB] px-5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#2F4AC5]"
        >
          Search
        </button>
      </form>

      {search && (
        <Link href={buildUrl("")} className="shrink-0 text-[13px] text-[#94A3B8] hover:text-[#475569]">
          Clear search ✕
        </Link>
      )}
    </div>
  );
}
