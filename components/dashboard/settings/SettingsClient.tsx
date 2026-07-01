"use client";

import { useState } from "react";

import { ProfileHeroCard } from "@/components/dashboard/settings/ProfileHeroCard";
import { ProfileSection } from "@/components/dashboard/settings/ProfileSection";
import { SecuritySection } from "@/components/dashboard/settings/SecuritySection";
import { NotificationsSection } from "@/components/dashboard/settings/NotificationsSection";
import { DangerZoneSection } from "@/components/dashboard/settings/DangerZoneSection";

const NAV_ITEMS = [
  { key: "profile", label: "Profile Information" },
  { key: "security", label: "Security" },
  { key: "notifications", label: "Notifications Preferences" },
  { key: "danger", label: "Danger Zone" },
] as const;

type SectionKey = (typeof NAV_ITEMS)[number]["key"];

export function SettingsClient({
  userId,
  email,
  fullName,
  phone,
  country,
  dateOfBirth,
  role,
  createdAt,
}: {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  country: string;
  dateOfBirth: string;
  role: string | null;
  createdAt: string | null;
}) {
  const [activeSection, setActiveSection] = useState<SectionKey>("profile");

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-[28px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
          Settings
        </h1>
        <p className="mt-1 text-[15px] text-[#64748B]">
          Manage your account information and preferences.
        </p>
      </div>

      <ProfileHeroCard fullName={fullName} role={role} createdAt={createdAt} />

      <div className="flex flex-col gap-10 md:flex-row">
        <div className="md:hidden">
          <div
            className="flex gap-2 overflow-x-auto pb-2"
            style={{ scrollbarWidth: "none" }}
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveSection(item.key)}
                className={`shrink-0 whitespace-nowrap rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  activeSection === item.key
                    ? "bg-primary-light font-semibold text-primary"
                    : "text-[#64748B] hover:bg-section-alt hover:text-heading"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <nav
          className="hidden h-fit w-[220px] shrink-0 flex-col gap-1 md:sticky md:top-10 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveSection(item.key)}
              className={`block rounded-[10px] px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-150 ${
                activeSection === item.key
                  ? "bg-primary-light font-semibold text-primary"
                  : "text-[#64748B] hover:bg-section-alt hover:text-heading"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1">
          {activeSection === "profile" && (
            <ProfileSection
              userId={userId}
              email={email}
              initialFullName={fullName}
              initialPhone={phone}
              initialCountry={country}
              initialDateOfBirth={dateOfBirth}
            />
          )}
          {activeSection === "security" && <SecuritySection />}
          {activeSection === "notifications" && <NotificationsSection />}
          {activeSection === "danger" && <DangerZoneSection />}
        </div>
      </div>
    </div>
  );
}
