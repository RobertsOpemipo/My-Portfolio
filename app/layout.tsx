import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, Inter, JetBrains_Mono, Space_Grotesk, Syne } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeScript } from "@/components/ThemeScript";
import { SWRegister } from "@/components/SWRegister";
import { profile } from "@/lib/profile";
import { DEFAULT_THEME, THEMES } from "@/lib/themes";
import "./globals.css";

// Variable fonts, self-hosted by next/font (no layout shift: size-adjusted fallbacks).
// Only body + default display face are preloaded; the other templates' faces load on demand.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", preload: true /* set true for whichever face DEFAULT_THEME uses */ });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap", preload: false });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", preload: false });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap", preload: false });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", preload: false });

const url = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: `${profile.name} · ${profile.role}`, template: `%s · ${profile.name}` },
  description: profile.intro,
  openGraph: { title: `${profile.name} · ${profile.role}`, description: profile.headline, type: "website" },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // enables env(safe-area-inset-*) on notched phones
  themeColor: THEMES[DEFAULT_THEME].three[THEMES[DEFAULT_THEME].nativeMode].bg,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const t = THEMES[DEFAULT_THEME];
  return (
    <html lang="en" data-theme={t.id} data-mode={t.nativeMode} suppressHydrationWarning
      className={`${inter.variable} ${fraunces.variable} ${bricolage.variable} ${syne.variable} ${space.variable} ${mono.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <SWRegister />
      </body>
    </html>
  );
}
