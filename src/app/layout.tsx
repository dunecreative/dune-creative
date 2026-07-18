import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from "@/components/Providers";
import { getSectionContent, DEFAULT_CONTENT, type SiteSettingsContent } from "@/lib/page-content";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSectionContent<SiteSettingsContent>(
    "site",
    "settings",
    DEFAULT_CONTENT.site.settings
  );
  
  return {
    title: {
      template: `%s | ${settings.defaultSeoTitle}`,
      default: settings.defaultSeoTitle,
    },
    description: settings.defaultSeoDescription,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSectionContent<SiteSettingsContent>(
    "site",
    "settings",
    DEFAULT_CONTENT.site.settings
  );
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={{ "--accent-color": settings.accentColor } as React.CSSProperties}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
