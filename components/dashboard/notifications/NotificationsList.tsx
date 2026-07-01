"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { formatRelativeTime, formatShortDate } from "@/lib/dashboard";

export type Category = "Application" | "Credential";

export type Notification = {
  id: string;
  category: Category;
  title: string;
  body: string;
  time: string;
  href: string;
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "Application", label: "Applications" },
  { key: "Credential", label: "Credentials" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

const CATEGORY_STYLES: Record<Category, { bg: string; color: string; letter: string }> = {
  Application: { bg: "#EEF2FF", color: "#3B5BDB", letter: "A" },
  Credential: { bg: "#ECFDF5", color: "#10B981", letter: "C" },
};

function CategoryIndicator({ category }: { category: Category }) {
  const style = CATEGORY_STYLES[category];
  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-badge sm:h-10 sm:w-10"
      style={{ backgroundColor: style.bg }}
    >
      <span className="text-sm font-bold" style={{ color: style.color }}>
        {style.letter}
      </span>
    </div>
  );
}

function formatTime(dateString: string): string {
  return formatRelativeTime(dateString) ?? formatShortDate(dateString);
}

export function NotificationsList({ notifications }: { notifications: Notification[] }) {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const filteredItems =
    activeFilter === "all" ? notifications : notifications.filter((n) => n.category === activeFilter);

  return (
    <div>
      <div className="mb-6 flex gap-1 overflow-x-auto" style={{ scrollbarWidth: "none", whiteSpace: "nowrap" }}>
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => setActiveFilter(filter.key)}
            className={`shrink-0 rounded-input px-4 py-2 text-sm font-medium transition-all duration-150 ${
              activeFilter === filter.key
                ? "bg-primary-light font-semibold text-primary"
                : "text-[#64748B] hover:bg-section-alt hover:text-heading"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {filteredItems.length === 0 ? (
          <div className="px-8 py-16 text-center">
            <span className="block text-[48px] font-bold leading-none text-[#F1F5F9]">0</span>
            <h2 className="mt-2 text-lg font-bold text-heading">No notifications yet</h2>
            <p className="mx-auto mt-2 max-w-[320px] text-sm leading-[1.6] text-[#64748B]">
              Notifications for this category will appear here when there is activity on your
              account.
            </p>
          </div>
        ) : (
          filteredItems.map((item, index) => (
            <div
              key={item.id}
              onClick={() => router.push(item.href)}
              className={`flex cursor-pointer items-start gap-4 px-5 py-5 transition-colors duration-150 hover:bg-section-alt sm:px-6 ${
                index < filteredItems.length - 1 ? "border-b border-section-alt" : ""
              }`}
            >
              <CategoryIndicator category={item.category} />

              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-heading">{item.title}</p>
                <p className="mt-1 text-sm leading-[1.5] text-[#64748B]">{item.body}</p>
                <p className="mt-1.5 text-xs text-[#94A3B8]">{formatTime(item.time)}</p>
              </div>

              <span className="shrink-0 text-[13px] font-medium text-primary">View →</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
