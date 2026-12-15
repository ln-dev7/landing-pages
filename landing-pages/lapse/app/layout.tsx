import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/mona-sans-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "200 900",
});
const mono = localFont({
  src: [
    { path: "./fonts/azeret-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/azeret-mono-latin-500-normal.woff2", weight: "500" },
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
  authors: [{ name: "LN", url: "https://lndev.me" }],
  creator: "LN",
  publisher: "Shadcn Pages",
  title: "Lapse — Every failed payment, recovered.",
  description:
    "An imagined payment recovery tool for subscriptions: it retries each declined card on the right morning and writes to the customer only when it has to.",
  metadataBase: new URL("https://lapse-lndev.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
