import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { auth } from "@/auth";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { getSiteBaseUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteBaseUrl();

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Club Zero MMA",
    template: "%s · Club Zero MMA",
  },
  description:
    "Curated MMA and combat-sports clips — filter by discipline, save favorites, open originals on YouTube and Instagram.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Club Zero MMA",
    title: "Club Zero MMA",
    description:
      "Curated MMA and combat-sports clips by discipline — likes, outbound opens, embed gallery.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Club Zero MMA",
    description:
      "Curated fight clips — Boxing, BJJ, Muay Thai, MMA, and more.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <Providers session={session}>
          <SiteHeader />
          <div className="flex-1">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
