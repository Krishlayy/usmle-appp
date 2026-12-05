import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import { LayoutUIWrapper } from "@/components/LayoutUIWrapper";
import "./globals.css";

// One family: Inter for interface text and headlines.
const sans = Inter({ subsets: ["latin"], variable: "--font-sans-body", display: "swap" });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "MicroQBank | USMLE Step 1 Question Banks",
  description:
    "Focused USMLE Step 1 question banks with complete rationales and video mnemonics.",
  openGraph: { type: "website", siteName: "MicroQBank", title: "MicroQBank | Board preparation, made memorable", description: "Focused USMLE Step 1 question banks with complete rationales and video mnemonics." },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0B2447" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body className={`font-sans antialiased min-h-screen flex flex-col`}>
        <Providers>
          <a href="#main" className="sr-only z-[100] rounded-full bg-white px-5 py-3 text-sm font-medium text-ink-950 shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <LayoutUIWrapper />
          <main id="main" className="flex-1 flex flex-col">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
