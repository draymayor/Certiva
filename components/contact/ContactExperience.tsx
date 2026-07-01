"use client";

import { useState } from "react";
import Link from "next/link";

import { QUICK_LINKS, type ReasonId } from "@/components/contact/contact-data";
import { ReasonSelector } from "@/components/contact/ReasonSelector";
import { InfoPanel } from "@/components/contact/InfoPanel";
import { ContactForm } from "@/components/contact/ContactForm";

export function ContactExperience() {
  const [reason, setReason] = useState<ReasonId>("application");

  return (
    <div className="px-6 pb-24">
      <ReasonSelector selected={reason} onSelect={setReason} />

      <div className="mx-auto mt-12 grid max-w-[1000px] grid-cols-1 gap-8 lg:grid-cols-[42%_58%] lg:gap-12">
        <div className="order-2 lg:order-1">
          <InfoPanel reason={reason} />
        </div>
        <div
          className="order-1 rounded-[20px] border border-border bg-surface-white p-10 lg:order-2"
          style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
        >
          <ContactForm reason={reason} />
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-[1000px] overflow-hidden rounded-[20px] border border-border bg-surface-white">
        <div className="border-b border-border px-8 py-6">
          <h3 className="text-base font-bold text-heading">Quick Help</h3>
        </div>
        {QUICK_LINKS.map((link, i) => (
          <Link
            key={link.left}
            href={link.href}
            className={`flex items-center justify-between gap-4 px-8 py-5 transition-colors hover:bg-section-alt ${
              i !== QUICK_LINKS.length - 1 ? "border-b border-border" : ""
            }`}
          >
            <span className="text-[15px] text-body">{link.left}</span>
            <span className="shrink-0 text-sm font-medium text-primary">{link.right}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
