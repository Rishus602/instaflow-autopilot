import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InstaFlow Free — Self-Hosted Instagram Automation Suite",
  description:
    "100% free self-hosted Instagram automation: Auto-DM, comment replies, post & Reel scheduler, AI captions, and analytics using the official Instagram Graph API.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
