"use client";

import { useState } from "react";

type ToggleKey =
  | "applicationUpdates"
  | "credentialIssued"
  | "moreInfoRequired"
  | "securityAlerts"
  | "newsUpdates";

const TOGGLES: { key: ToggleKey; title: string; description: string }[] = [
  {
    key: "applicationUpdates",
    title: "Application Updates",
    description: "Receive emails when your application status changes.",
  },
  {
    key: "credentialIssued",
    title: "Credential Issued",
    description: "Receive emails when a new credential is issued to your account.",
  },
  {
    key: "moreInfoRequired",
    title: "More Information Required",
    description: "Receive emails when your application requires additional documents.",
  },
  {
    key: "securityAlerts",
    title: "Security Alerts",
    description: "Receive emails about important security events on your account.",
  },
  {
    key: "newsUpdates",
    title: "Certiva News & Updates",
    description: "Receive occasional product updates and announcements from Certiva.",
  },
];

const INITIAL_STATE: Record<ToggleKey, boolean> = {
  applicationUpdates: true,
  credentialIssued: true,
  moreInfoRequired: true,
  securityAlerts: true,
  newsUpdates: false,
};

function ToggleSwitch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      style={{
        width: 44,
        height: 24,
        borderRadius: 9999,
        background: on ? "#3B5BDB" : "#E2E8F0",
        transition: "background 0.2s ease",
        position: "relative",
        cursor: "pointer",
        border: "none",
        outline: "none",
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        padding: 2,
      }}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: 9999,
          background: "white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          transition: "transform 0.2s ease",
          transform: on ? "translateX(20px)" : "translateX(0px)",
          flexShrink: 0,
        }}
      />
    </button>
  );
}

// TODO: persist to profiles table in V2
export function NotificationsSection() {
  const [toggles, setToggles] = useState(INITIAL_STATE);

  const toggle = (key: ToggleKey) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="overflow-hidden rounded-card border border-border bg-white">
      <div className="border-b border-[#F1F5F9] px-7 py-6">
        <h2 className="text-lg font-bold text-heading">Notification Preferences</h2>
        <p className="mt-0.5 text-[13px] text-[#94A3B8]">
          Choose which emails Certiva sends you.
        </p>
      </div>

      <div className="flex flex-col px-7">
        {TOGGLES.map((item, index) => (
          <div
            key={item.key}
            className={`flex items-center justify-between gap-4 py-[18px] ${
              index < TOGGLES.length - 1 ? "border-b border-[#F1F5F9]" : ""
            }`}
          >
            <div>
              <p className="text-[15px] font-medium text-heading">{item.title}</p>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">{item.description}</p>
            </div>
            <ToggleSwitch on={toggles[item.key]} onClick={() => toggle(item.key)} />
          </div>
        ))}
      </div>
    </div>
  );
}
