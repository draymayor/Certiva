"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const OPTIONS = [
  { label: "Apply for IRN", href: "/apply/irn" },
  { label: "Apply for BRN", href: "/apply/brn" },
  { label: "Apply for TMV", href: "/apply/tmv" },
];

export function GetVerifiedDropdown() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-button bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
      >
        Get Verified{" "}
        <span
          className="inline-block text-xs transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          ∨
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-30 mt-2 w-52 rounded-xl border border-border bg-surface-white p-2"
          style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
        >
          {OPTIONS.map((option) => (
            <Link
              key={option.href}
              href={option.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-4 py-2.5 text-sm text-[#475569] transition-colors hover:bg-section-alt hover:text-heading"
            >
              {option.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
