import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carlos Olivencia Professional Services",
  description: "Notary, English-Spanish translation, and QuickBooks accounting services in the Bronx and New York City.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/boriken-logo.png",
    shortcut: "/boriken-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
