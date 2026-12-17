import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";

// Both fonts are downloaded at build time and served by the site itself
// (no request to a font host at runtime).
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "DineCraft | Fresh food delivered warm",
  description:
    "Order pizza, pasta and desserts from DineCraft for delivery. Pay cash or card on delivery.",
};

export const viewport: Viewport = {
  themeColor: "#FFF8EF",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
