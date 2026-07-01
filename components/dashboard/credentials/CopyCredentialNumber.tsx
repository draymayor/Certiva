"use client";

import { useState } from "react";

export function CopyCredentialNumber({ credentialNumber }: { credentialNumber: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(credentialNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex gap-2">
      <input
        type="text"
        readOnly
        value={credentialNumber}
        className="h-10 flex-1 rounded-input border-[1.5px] border-border bg-section-alt px-3 font-mono text-[13px] text-heading outline-none"
      />
      <button
        type="button"
        onClick={handleCopy}
        className="h-10 shrink-0 rounded-input border-[1.5px] px-4 text-[13px] font-semibold transition-colors duration-150"
        style={{
          borderColor: copied ? "#10B981" : "#3B5BDB",
          color: copied ? "#10B981" : "#3B5BDB",
          backgroundColor: "white",
        }}
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
    </div>
  );
}
