import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { PrePaint } from "@/components/PrePaint";
import { SWRegister } from "@/components/SWRegister";
import { profile } from "@/lib/profile";
import "./globals.css";

// One variable family. The width axis (75–125) gives headings their character; body stays at 100.
const mona = Mona_Sans({ subsets: ["latin"], variable: "--font-mona", display: "swap", axes: ["wdth"] });

const url = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: `${profile.name}, ${profile.role.toLowerCase()}`, template: `%s | ${profile.name}` },
  description: profile.lede,
  openGraph: { title: profile.name, description: profile.lede, type: "website" },
  twitter: { card: "summary_large_image", title: profile.name, description: profile.lede },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8eaed" },
    { media: "(prefers-color-scheme: dark)", color: "#15161a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light" suppressHydrationWarning className={mona.variable}>
      <head>
        <PrePaint />
        <noscript><style>{".intro{display:none!important}"}</style></noscript>
      </head>
      <body>
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
