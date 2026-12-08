import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CourtVision",
    template: "%s | CourtVision",
  },
  description:
    "A shared team workspace for coaching staff and players to manage the season and understand performance.",
  applicationName: "CourtVision",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--color-page-bg)] text-[var(--color-ink)] antialiased">
        {children}
      </body>
    </html>
  );
}
