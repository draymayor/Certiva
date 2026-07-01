"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/shared/Logo";
import { UserMenu } from "@/components/dashboard/UserMenu";
import { NAV_SECTIONS } from "@/components/dashboard/nav-items";

export function Sidebar({
  fullName,
  role,
}: {
  fullName: string | null;
  role: string | null;
}) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col overflow-hidden border-r border-border bg-surface-white lg:flex">
      <div className="px-5 py-6">
        <Link href="/dashboard">
          <Logo />
        </Link>
        <div className="mt-5 border-t border-[#F1F5F9]" />
      </div>

      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-1">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="mb-1.5 mt-1 px-2 text-[10px] font-semibold tracking-[0.1em] text-[#94A3B8]">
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
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-[9px] text-sm font-medium transition-all duration-150 ${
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

      <div className="border-t border-[#F1F5F9] px-3 py-4">
        <UserMenu fullName={fullName} role={role} />
      </div>
    </aside>
  );
}
