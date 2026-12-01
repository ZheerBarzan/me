import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import { profile } from "@/lib/content";
import "./globals.css";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const terminal = JetBrains_Mono({ variable: "--font-terminal", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://zheerbarzan.dev"),
  title: {
    default: `${profile.name} · ${profile.role}`,
    template: `%s · ${profile.name}`,
  },
  description: profile.bio,
  verification: { google: "jxtih5vfdtwOM82XjC5YZG6FaQ-ZW8vdvPAXme3XBTA" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title: `${profile.name} · ${profile.role}`,
    description: profile.headline,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${terminal.variable} dark antialiased`}>
      <body className="min-h-dvh font-sans">
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
