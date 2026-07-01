"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/shared/Logo";
import { UserMenu } from "@/components/dashboard/UserMenu";
import { NAV_SECTIONS } from "@/components/dashboard/nav-items";

export function MobileNav({
  fullName,
  role,
}: {
  fullName: string | null;
  role: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between border-b border-border bg-surface-white px-5 lg:hidden">
        <Link href="/dashboard">
          <Logo />
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="flex h-11 w-11 flex-col items-center justify-center gap-[5px]"
        >
          <span className="block h-0.5 w-5 bg-[#475569]" />
          <span className="block h-0.5 w-5 bg-[#475569]" />
          <span className="block h-0.5 w-5 bg-[#475569]" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 bg-surface-white p-6 lg:hidden">
          <div className="flex items-center justify-between">
            <Logo />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="flex h-11 w-11 items-center justify-center text-xl text-[#475569]"
            >
              ✕
            </button>
          </div>

          <nav className="mt-8 flex flex-col gap-6">
            {NAV_SECTIONS.map((section) => (
              <div key={section.label}>
                <p className="mb-2 px-2 text-[10px] font-semibold tracking-[0.1em] text-[#94A3B8]">
                  {section.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {section.items.map((item) => {
                    const isActive =
                      item.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-4 py-3.5 text-[15px] font-medium transition-colors ${
                          isActive
                            ? "bg-primary-light font-semibold text-primary"
                            : "text-[#64748B] hover:bg-section-alt hover:text-heading"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-[2px] ${
                            isActive ? "bg-primary" : "bg-border"
                          }`}
                        />
                        {item.label}
                        {!!item.badge && (
                          <span className="ml-auto rounded-badge bg-primary px-[7px] py-[2px] text-[11px] font-bold text-white">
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

          <div className="mt-8 border-t border-[#F1F5F9] pt-4">
            <UserMenu fullName={fullName} role={role} />
          </div>
        </div>
      )}
    </>
  );
}
