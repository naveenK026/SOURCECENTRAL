import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";

import "./globals.css";

export const metadata: Metadata = {
  title: "SourceCentral",
  description: "India's intelligence-led B2B sourcing platform."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink font-body text-cloud antialiased">
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(63,224,143,0.14),transparent_25%),radial-gradient(circle_at_80%_0%,rgba(40,120,221,0.18),transparent_22%)]" />
        <SiteHeader />
        <main className="relative">{children}</main>
      </body>
    </html>
  );
}
