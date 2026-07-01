"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { AdminUserMenu } from "@/components/admin/AdminUserMenu";
import { getAdminNavSections } from "@/components/admin/nav-items";

function isItemActive(itemHref: string, pathname: string, search: string): boolean {
  const [itemPath, itemQuery] = itemHref.split("?");

  if (itemPath === "/admin") {
    return pathname === "/admin" && !itemQuery && !search;
  }

  if (!pathname.startsWith(itemPath)) return false;

  if (!itemQuery) return true;

  return search === itemQuery;
}

export function MobileNav({
  fullName,
  role,
  pendingCount,
}: {
  fullName: string | null;
  role: string | null;
  pendingCount: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const [open, setOpen] = useState(false);

  const sections = getAdminNavSections({ role, pendingCount });

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.06] bg-[#1E293B] px-5 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <Image
            src="/Certiva-logo-Reversed-version.png"
            alt=""
            width={22}
            height={22}
            className="shrink-0"
            aria-hidden="true"
          />
          <span className="text-[14px] font-bold text-white">CERTIVA Admin</span>
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] text-[#94A3B8]"
        >
          <span className="block h-0.5 w-5 bg-current" />
          <span className="block h-0.5 w-5 bg-current" />
          <span className="block h-0.5 w-5 bg-current" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 bg-[#1E293B] p-6 lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/Certiva-logo-Reversed-version.png"
                alt=""
                width={22}
                height={22}
                className="shrink-0"
                aria-hidden="true"
              />
              <span className="text-[14px] font-bold text-white">CERTIVA Admin</span>
            </div>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="flex h-11 w-11 items-center justify-center text-xl text-white"
            >
              ✕
            </button>
          </div>

          <nav className="mt-8 flex flex-col gap-6 overflow-y-auto">
            {sections.map((section) => (
              <div key={section.label}>
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#475569]">
                  {section.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {section.items.map((item) => {
                    const active = isItemActive(item.href, pathname, search);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-4 py-3.5 text-[15px] font-medium transition-colors ${
                          active
                            ? "bg-[#3B5BDB]/25 font-semibold text-white"
                            : "text-[#94A3B8] hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-[2px] ${
                            active ? "bg-[#3B5BDB]" : "bg-[#334155]"
                          }`}
                        />
                        {item.label}
                        {!!item.badge && (
                          <span className="ml-auto shrink-0 rounded-badge bg-[#3B5BDB] px-[7px] py-[2px] text-[11px] font-bold text-white">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-8 border-t border-white/[0.06] pt-4">
            <AdminUserMenu fullName={fullName} role={role} />
          </div>
        </div>
      )}
    </>
  );
}
