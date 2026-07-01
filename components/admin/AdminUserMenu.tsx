import { signOutAction } from "@/app/(dashboard)/actions";
import { getInitials } from "@/lib/dashboard";

export function AdminUserMenu({
  fullName,
  role,
}: {
  fullName: string | null;
  role: string | null;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-white/[0.04]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3B5BDB]/30 text-[13px] font-bold text-[#93A8F4]">
        {getInitials(fullName)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-[#E2E8F0]">
          {fullName || "Certiva Admin"}
        </p>
        <p
          className={
            role === "super_admin"
              ? "text-[11px] font-semibold text-[#3B5BDB]"
              : "text-[11px] text-[#64748B]"
          }
        >
          {role === "super_admin" ? "Super Admin" : "Admin"}
        </p>
      </div>
      <form action={signOutAction} className="ml-auto shrink-0">
        <button
          type="submit"
          className="text-[11px] text-[#475569] transition-colors hover:text-[#EF4444]"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
