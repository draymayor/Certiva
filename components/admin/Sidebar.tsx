"use client";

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

export function Sidebar({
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

  const sections = getAdminNavSections({ role, pendingCount });

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[260px] flex-col overflow-hidden border-r border-white/[0.06] bg-[#1E293B] lg:flex">
      <div className="px-5 py-6">
        <div className="flex items-center justify-between gap-2.5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image
              src="/Certiva-logo-Reversed-version.png"
              alt=""
              width={28}
              height={28}
              className="shrink-0"
              aria-hidden="true"
            />
            <div>
              <span className="block text-[13px] font-bold tracking-[0.08em] text-white">
                CERTIVA
              </span>
              <span className="block text-[10px] tracking-[0.06em] text-[#64748B]">
                Admin Panel
              </span>
            </div>
          </Link>

          <Link
            href="/dashboard"
            title="Back to your account"
            className="shrink-0 rounded-[6px] border border-white/10 px-2.5 py-1 text-[11px] text-[#64748B] transition-colors hover:border-white/30 hover:text-white"
          >
            Exit Admin
          </Link>
        </div>
        <div className="mt-5 border-t border-white/[0.06]" />
      </div>

      <nav className="flex flex-1 flex-col overflow-y-auto px-3 py-1">
        {sections.map((section, index) => (
          <div key={section.label}>
            <p
              className={`mb-1.5 px-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#475569] ${
                index === 0 ? "mt-0" : "mt-4"
              }`}
            >
              {section.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = isItemActive(item.href, pathname, search);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-[9px] text-sm font-medium transition-all duration-150 ${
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

      <div className="border-t border-white/[0.06] px-3 py-4">
        <AdminUserMenu fullName={fullName} role={role} />
      </div>
    </aside>
  );
}
