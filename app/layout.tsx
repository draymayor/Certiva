import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Certiva — Verify Once. Prove Anywhere.",
  description:
    "Certiva issues trusted verification credentials for individuals, businesses, and merchants. Build trust, unlock opportunities, and grow globally.",
  icons: {
    icon: [{ url: "/Certiva-logo-dark.png", type: "image/png" }],
    shortcut: "/Certiva-logo-dark.png",
    apple: "/Certiva-logo-dark.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="bg-warm-white font-sans text-body antialiased">
        {children}
      </body>
    </html>
  );
}
