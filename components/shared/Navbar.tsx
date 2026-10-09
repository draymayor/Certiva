"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Verify", href: "/verify" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const CREDENTIALS = [
  {
    code: "IRN",
    badgeBg: "bg-primary-light",
    badgeFg: "text-primary",
    title: "Identity Reference Number",
    description: "Verify your personal identity globally",
    price: "$49 one-time",
    href: "/pricing",
  },
  {
    code: "BRN",
    badgeBg: "bg-status-verified-bg",
    badgeFg: "text-status-verified",
    title: "Business Reference Number",
    description: "Verify your business legitimacy",
    price: "$99 one-time",
    href: "/pricing",
  },
  {
    code: "TMV",
    badgeBg: "bg-status-pending-bg",
    badgeFg: "text-status-pending",
    title: "Trusted Merchant Verification",
    description: "Verify your merchant credibility",
    price: "$119 one-time",
    href: "/pricing",
  },
];

const USE_CASES = [
  {
    number: "01",
    title: "Individuals",
    description: "Build a verified digital identity that works everywhere",
    href: "/blog/building-trust-as-a-freelancer",
  },
  {
    number: "02",
    title: "Businesses",
    description: "Prove your business is legitimate to clients and partners",
    href: "/blog/why-your-business-needs-a-brn",
  },
  {
    number: "03",
    title: "Merchants",
    description: "Get TMV certified and close more sales with trust",
    href: "/blog/how-verified-merchants-close-more-sales",
  },
  {
    number: "04",
    title: "Marketplaces & Platforms",
    description: "Reduce fraud by requiring verified credentials",
    href: "/blog/how-marketplaces-reduce-fraud-with-certiva",
  },
];

const PRODUCTS_MOBILE_LINKS = [
  { label: "IRN", href: "/pricing" },
  { label: "BRN", href: "/pricing" },
  { label: "TMV", href: "/pricing" },
  { label: "Individuals", href: "/blog/building-trust-as-a-freelancer" },
  { label: "Businesses", href: "/blog/why-your-business-needs-a-brn" },
  { label: "Merchants", href: "/blog/how-verified-merchants-close-more-sales" },
  { label: "Marketplaces", href: "/blog/how-marketplaces-reduce-fraud-with-certiva" },
];

function ProductsMegaMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimeout = () => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
  };

  const handleEnter = () => {
    clearCloseTimeout();
    setIsOpen(true);
  };

  const handleLeave = () => {
    clearCloseTimeout();
    closeTimeout.current = setTimeout(() => setIsOpen(false), 100);
  };

  useEffect(() => clearCloseTimeout, []);

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        className={cn(
          "flex items-center text-[15px] font-medium transition-colors",
          isOpen ? "text-heading" : "text-heading/80 hover:text-heading"
        )}
      >
        Products
        <span
          className="ml-1 text-xs text-[#94A3B8] transition-transform duration-150"
          style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          ∨
        </span>
      </button>

      <div
        className="absolute left-1/2 top-full z-50 mt-2 w-[720px] max-w-[calc(100vw-48px)] -translate-x-1/2 rounded-2xl border border-border bg-surface-white p-8 transition-all duration-150 ease-out"
        style={{
          boxShadow: "0 20px 60px rgba(0,0,0,0.10)",
          opacity: isOpen ? 1 : 0,
          transform: `translate(-50%, ${isOpen ? "0px" : "-8px"})`,
          visibility: isOpen ? "visible" : "hidden",
          pointerEvents: isOpen ? "auto" : "none",
        }}
      >
        <div className="grid grid-cols-2 gap-10">
          <div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#94A3B8]">
              Credentials
            </p>
            <div className="flex flex-col gap-1">
              {CREDENTIALS.map((item) => (
                <Link
                  key={item.code}
                  href={item.href}
                  className="flex items-start gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-section-alt"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[13px] font-bold ${item.badgeBg} ${item.badgeFg}`}
                  >
                    {item.code}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-semibold text-heading">{item.title}</span>
                    <span className="text-[13px] leading-[1.4] text-[#94A3B8]">
                      {item.description}
                    </span>
                    <span className="mt-1 text-[13px] font-semibold text-primary">
                      {item.price}
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="my-4 border-t border-border" />

            <Link
              href="/pricing"
              className="block rounded-lg px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-light"
            >
              Compare all plans →
            </Link>
          </div>

          <div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#94A3B8]">
              Use Cases
            </p>
            <div className="flex flex-col gap-1">
              {USE_CASES.map((item) => (
                <Link
                  key={item.number}
                  href={item.href}
                  className="flex items-start gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-section-alt"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-section-alt text-sm font-bold text-primary">
                    {item.number}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-semibold text-heading">{item.title}</span>
                    <span className="text-[13px] leading-[1.4] text-[#94A3B8]">
                      {item.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="-mx-8 -mb-8 mt-6 flex items-center justify-between rounded-b-2xl border-t border-border bg-section-alt px-8 py-5">
          <div>
            <p className="text-[13px] text-body">Verify Once. Prove Anywhere.</p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              ✓ One-time payment · ✓ Valid forever · ✓ Global coverage
            </p>
          </div>
          <Link href="/auth/register">
            <Button variant="primary" size="sm" className="rounded-full">
              Get Verified →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function ProductsAccordionMobile({ onNavigate }: { onNavigate: () => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
        className="flex min-h-[44px] w-full items-center justify-between text-[15px] font-medium text-heading"
      >
        Products
        <span className="text-base text-[#94A3B8]">{isOpen ? "×" : "+"}</span>
      </button>
      {isOpen && (
        <div className="flex flex-col">
          {PRODUCTS_MOBILE_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={onNavigate}
              className="flex min-h-[44px] items-center py-3 pl-8 pr-4 text-[15px] text-body transition-colors hover:bg-section-alt"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full bg-surface-white/95 backdrop-blur transition-shadow",
        scrolled && "border-b border-border shadow-subtle"
      )}
    >
      <nav className="mx-auto flex h-[72px] max-w-content items-center justify-between px-6">
        <Link href="/" aria-label="Certiva home">
          <Logo />
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          <ProductsMegaMenu />
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="flex items-center text-[15px] font-medium text-heading/80 transition-colors hover:text-heading"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/auth/login">
            <Button variant="ghost" size="sm">
              Log In
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button variant="primary" size="sm">
              Get Verified
            </Button>
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative flex h-11 w-11 flex-col items-center justify-center gap-[5px] lg:hidden"
        >
          <span
            className={cn(
              "block h-0.5 w-6 bg-heading transition-transform",
              open && "translate-y-[7px] rotate-45"
            )}
          />
          <span
            className={cn(
              "block h-0.5 w-6 bg-heading transition-opacity",
              open && "opacity-0"
            )}
          />
          <span
            className={cn(
              "block h-0.5 w-6 bg-heading transition-transform",
              open && "-translate-y-[7px] -rotate-45"
            )}
          />
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-surface-white px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            <ProductsAccordionMobile onNavigate={() => setOpen(false)} />
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center text-[15px] font-medium text-heading"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <Link href="/auth/login" onClick={() => setOpen(false)}>
              <Button variant="secondary" className="w-full">
                Log In
              </Button>
            </Link>
            <Link href="/auth/register" onClick={() => setOpen(false)}>
              <Button variant="primary" className="w-full">
                Get Verified
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
