import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";
import type { Metadata } from "next";
import { brand, shareImage, siteUrl } from "@/lib/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: brand,
  title: { default: brand, template: "%s | MGT" },
  description: "Meet people in Mumbai through social events, games, treks and virtual meetups.",
  openGraph: { type: "website", siteName: brand, images: [shareImage()] },
  twitter: { card: "summary_large_image", images: [shareImage()] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
    >
      <body 
      className="min-h-screen w-full flex flex-col px-4 sm:px-10 md:px-16 2xl:px-20 bg-background">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
