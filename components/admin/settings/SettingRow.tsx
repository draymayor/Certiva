"use client";

import { useState } from "react";

import { updatePlatformSetting } from "@/app/(admin)/admin/settings/actions";

function ToggleSwitch({
  on,
  onClick,
  color = "#3B5BDB",
}: {
  on: boolean;
  onClick: () => void;
  color?: string;
}) {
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
        background: on ? color : "#E2E8F0",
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

export type SettingInputType = "text" | "email" | "number" | "toggle";

// One editable platform_settings row. Each row saves independently via
// updatePlatformSetting(key, value) — there's no page-wide "Save all".
export function SettingRow({
  settingKey,
  label,
  description,
  initialValue,
  inputType,
  bordered = true,
  toggleColor = "#3B5BDB",
  activeNotice,
}: {
  settingKey: string;
  label: string;
  description?: string | null;
  initialValue: string | null;
  inputType: SettingInputType;
  bordered?: boolean;
  toggleColor?: string;
  activeNotice?: string;
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSave(nextValue: string) {
    setSaving(true);
    setError(null);
    setSaved(false);

    const result = await updatePlatformSetting(settingKey, nextValue);

    setSaving(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (inputType === "toggle") {
    const on = value === "true";
    return (
      <div
        className={`flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between ${
          bordered ? "border-b border-[#F1F5F9]" : ""
        }`}
      >
        <div>
          <p className="text-[15px] font-medium text-[#1E293B]">{label}</p>
          {description && <p className="mt-0.5 text-[13px] text-[#94A3B8]">{description}</p>}
          {on && activeNotice && (
            <p className="mt-2 text-[13px] font-medium text-[#EF4444]">{activeNotice}</p>
          )}
          {error && <p className="mt-1 text-[13px] text-[#EF4444]">{error}</p>}
        </div>
        <ToggleSwitch
          on={on}
          color={toggleColor}
          onClick={() => {
            const next = on ? "false" : "true";
            setValue(next);
            handleSave(next);
          }}
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-2 py-4 ${bordered ? "border-b border-[#F1F5F9]" : ""}`}>
      <label className="text-[15px] font-medium text-[#1E293B]" htmlFor={`setting-${settingKey}`}>
        {label}
      </label>
      {description && <p className="text-[13px] text-[#94A3B8]">{description}</p>}

      <div className="mt-1 flex flex-wrap items-center gap-3">
        <input
          id={`setting-${settingKey}`}
          type={inputType}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
          className="h-10 w-full max-w-[320px] rounded-[8px] border-[1.5px] border-[#E2E8F0] px-3.5 text-[14px] text-[#1E293B] outline-none focus:border-[#3B5BDB]"
        />
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave(value)}
          className="h-10 shrink-0 rounded-[8px] bg-[#3B5BDB] px-4 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#2F4AC5] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {saved && !error && <span className="text-[13px] font-medium text-[#10B981]">Saved ✓</span>}
      </div>
      {error && <p className="text-[13px] text-[#EF4444]">{error}</p>}
    </div>
  );
}
