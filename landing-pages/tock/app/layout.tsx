import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/wix-madefor-display-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "400 800",
});
const mono = localFont({
  src: "./fonts/commit-mono-latin-400-normal.woff2",
  variable: "--font-mono",
  display: "swap",
  weight: "400",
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
  authors: [{ name: "LN", url: "https://lndev.me" }],
  creator: "LN",
  publisher: "Shadcn Pages",
  title: "Tock — Every job, on the tick.",
  description:
    "An imagined scheduler for developers: it runs cron jobs to the second, retries the ones that fail and bills per run.",
  metadataBase: new URL("https://tock-lndev.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#08080d",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
