import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/hanken-grotesk-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "100 900",
});
const display = localFont({
  src: "./fonts/young-serif-latin-400-normal.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "400",
});
const hand = localFont({
  src: "./fonts/caveat-latin-wght-normal.woff2",
  variable: "--font-hand",
  display: "swap",
  weight: "400 700",
});
const mono = localFont({
  src: [
    { path: "./fonts/courier-prime-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/courier-prime-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  keywords: [
    "shadcn pages",
    "shadcn templates",
    "shadcn/ui landing page",
    "Next.js landing page template",
    "Tailwind CSS landing page",
    "free landing page template",
    "open source",
  ],
  authors: [
    { name: "Miguel Fosso", url: "https://github.com/paulino237" },
    { name: "LN", url: "https://lndev.me" },
  ],
  creator: "LN",
  publisher: "Shadcn Pages",
  title: "Inkling — A journal that asks first.",
  description:
    "An imagined journal: one good question every morning, three lines from you, and a letter on Sunday that shows the thread running through your week.",
  metadataBase: new URL("https://inkling-lndev-community.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#f7f5ee",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${hand.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
