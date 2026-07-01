import { signOutAction } from "@/app/(dashboard)/actions";
import { getInitials, roleLabel } from "@/lib/dashboard";

export function UserMenu({
  fullName,
  role,
}: {
  fullName: string | null;
  role: string | null;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-section-alt">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-[13px] font-bold text-primary">
        {getInitials(fullName)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-heading">
          {fullName || "Certiva User"}
        </p>
        <p className="text-[11px] text-[#94A3B8]">{roleLabel(role)}</p>
      </div>
      <form action={signOutAction} className="shrink-0">
        <button
          type="submit"
          className="text-[11px] text-[#94A3B8] transition-colors hover:text-status-rejected"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
