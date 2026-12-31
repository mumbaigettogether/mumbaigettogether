import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";
import type { Metadata } from "next";
import { brand, siteUrl } from "@/lib/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: brand,
  title: { default: brand, template: "%s | MGT" },
  description: "Meet people in Mumbai through social events, games, treks and virtual meetups.",
  icons: { icon: "/logo/mgt_logo.svg" },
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
