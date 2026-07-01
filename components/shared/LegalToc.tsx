"use client";

import { useEffect, useState } from "react";

export type LegalTocSection = { id: string; label: string };

export function LegalToc({ sections }: { sections: LegalTocSection[] }) {
  const [activeId, setActiveId] = useState(sections[0].id);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-100px 0px -70% 0px", threshold: 0 }
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:block lg:w-[240px] lg:shrink-0">
        <div className="sticky top-[100px]">
          <p className="mb-4 text-sm font-semibold text-heading">Contents</p>
          <nav className="flex flex-col gap-1 border-l-2 border-border">
            {sections.map((section) => {
              const isActive = section.id === activeId;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={`-ml-px block rounded-lg border-l-2 px-3 py-2 text-sm transition-all duration-150 ${
                    isActive
                      ? "border-primary bg-primary-light font-medium text-primary"
                      : "border-transparent text-[#64748B] hover:bg-[#F1F5F9] hover:text-heading"
                  }`}
                >
                  {section.label}
                </a>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* MOBILE / TABLET DROPDOWN */}
      <div className="mb-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          className={`flex w-full items-center justify-between border border-border bg-surface-white px-5 py-3.5 text-sm font-medium text-heading ${
            mobileOpen ? "rounded-t-xl" : "rounded-xl"
          }`}
        >
          Jump to section
          <span
            className="text-[#94A3B8] transition-transform duration-150"
            style={{ transform: mobileOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          >
            ∨
          </span>
        </button>

        {mobileOpen && (
          <div className="rounded-b-xl border border-t-0 border-border bg-surface-white py-2">
            {sections.map((section, i) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={() => setMobileOpen(false)}
                className={`block px-5 py-3 text-sm text-body transition-colors hover:bg-section-alt hover:text-heading ${
                  i !== sections.length - 1 ? "border-b border-warm-white" : ""
                }`}
              >
                {section.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
