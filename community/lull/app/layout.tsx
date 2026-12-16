import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/outfit-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "100 900",
});
const display = localFont({
  src: "./fonts/bagel-fat-one-latin-400-normal.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "400",
});
const mono = localFont({
  src: [
    { path: "./fonts/dm-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/dm-mono-latin-500-normal.woff2", weight: "500" },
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
  title: "Lull — Fall asleep on purpose.",
  description:
    "An imagined bedtime app: pick when you want to be asleep and Lull lays out the half hour before it, lights down, phone away, four minutes of slow breathing.",
  metadataBase: new URL("https://lull-lndev-community.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#ffebd4",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
