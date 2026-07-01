export type AdminNavItem = { label: string; href: string; badge?: number };
export type AdminNavSection = { label: string; items: AdminNavItem[] };

export function getAdminNavSections({
  role,
  pendingCount,
}: {
  role: string | null;
  pendingCount: number;
}): AdminNavSection[] {
  const sections: AdminNavSection[] = [
    {
      label: "OVERVIEW",
      items: [{ label: "Dashboard", href: "/admin", badge: pendingCount }],
    },
    {
      label: "APPLICATIONS",
      items: [
        { label: "All Applications", href: "/admin/applications", badge: pendingCount },
        { label: "IRN Applications", href: "/admin/applications?type=irn" },
        { label: "BRN Applications", href: "/admin/applications?type=brn" },
        { label: "TMV Applications", href: "/admin/applications?type=tmv" },
      ],
    },
    {
      label: "MANAGEMENT",
      items: [
        { label: "Credentials", href: "/admin/credentials" },
        { label: "Users", href: "/admin/users" },
        { label: "Disputes", href: "/admin/disputes" },
      ],
    },
  ];

  if (role === "super_admin") {
    sections.push({
      label: "SYSTEM",
      items: [{ label: "Settings", href: "/admin/settings" }],
    });
  }

  return sections;
}
