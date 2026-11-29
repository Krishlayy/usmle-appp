import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import { LayoutUIWrapper } from "@/components/LayoutUIWrapper";
import "./globals.css";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MicroQBank | USMLE Step 1 Question Banks",
  description:
    "Focused USMLE Step 1 question banks with full distractor rationales, comparison tables and video mnemonics in an exam-style interface.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plex.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <Providers>
          <LayoutUIWrapper />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
