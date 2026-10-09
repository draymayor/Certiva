export type NavItem = { label: string; href: string; badge?: number };
export type NavSection = { label: string; items: NavItem[] };

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "MAIN",
    items: [
      { label: "Overview", href: "/dashboard" },
      { label: "Applications", href: "/dashboard/applications" },
      { label: "Credentials", href: "/dashboard/credentials" },
      { label: "Notifications", href: "/dashboard/notifications" },
    ],
  },
  {
    label: "ACCOUNT",
    items: [
      { label: "Billing", href: "/dashboard/billing" },
      { label: "Settings", href: "/dashboard/settings" },
      { label: "Help and Support", href: "/contact" },
    ],
  },
];
