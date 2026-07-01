import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#3B5BDB",
          dark: "#2F4AC5",
          light: "#EEF2FF",
        },
        heading: "#1E293B",
        body: "#475569",
        "warm-white": "#FAFAF8",
        "section-alt": "#F8FAFF",
        "surface-white": "#FFFFFF",
        "cta-dark": "#1E293B",
        border: "#E2E8F0",
        status: {
          verified: "#10B981",
          "verified-bg": "#ECFDF5",
          "verified-fg": "#047857",
          pending: "#F59E0B",
          "pending-bg": "#FEF3C7",
          "pending-fg": "#92400E",
          "more-info": "#F97316",
          "more-info-bg": "#FFEDD5",
          "more-info-fg": "#9A3412",
          rejected: "#EF4444",
          "rejected-bg": "#FEE2E2",
          "rejected-fg": "#991B1B",
          suspended: "#6B7280",
          "suspended-bg": "#F3F4F6",
          "suspended-fg": "#374151",
          review: "#3B5BDB",
          "review-bg": "#EEF2FF",
          "review-fg": "#2F4AC5",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        button: "10px",
        card: "16px",
        input: "8px",
        badge: "9999px",
      },
      boxShadow: {
        subtle: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        elevated: "0 4px 16px rgba(0,0,0,0.08)",
        strong: "0 10px 40px rgba(0,0,0,0.12)",
      },
      maxWidth: {
        content: "1200px",
      },
      letterSpacing: {
        tightest: "-0.02em",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "scroll-left": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "scroll-right": {
          from: { transform: "translateX(-50%)" },
          to: { transform: "translateX(0)" },
        },
        aurora: {
          from: { backgroundPosition: "50% 50%, 50% 50%" },
          to: { backgroundPosition: "350% 50%, 350% 50%" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "verify-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "scroll-left": "scroll-left 35s linear infinite",
        "scroll-right": "scroll-right 30s linear infinite",
        aurora: "aurora 60s linear infinite",
        "fade-up": "fade-up 0.3s ease-out",
        "verify-pulse": "verify-pulse 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
