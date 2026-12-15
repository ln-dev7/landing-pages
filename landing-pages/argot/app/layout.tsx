import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/host-grotesk-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "300 800",
});
const mono = localFont({
  src: [
    { path: "./fonts/sometype-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/sometype-mono-latin-500-normal.woff2", weight: "500" },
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
  title: "Argot — Write it once. Ship it in every language.",
  description:
    "An imagined localization agent: it reads each new string in context, translates it into forty languages and sends the result back as a pull request.",
  metadataBase: new URL("https://argot-lndev.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#f6f6f3",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
