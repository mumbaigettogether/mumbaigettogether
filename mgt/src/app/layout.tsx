import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";
import type { Metadata } from "next";
import { brand, shareImage, siteUrl } from "@/lib/metadata";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: brand,
  title: { default: brand, template: "%s | MGT" },
  description: "Meet people in Mumbai through social events, games, treks and virtual meetups.",
  openGraph: { type: "website", siteName: brand, images: [shareImage()] },
  twitter: { card: "summary_large_image", images: [shareImage()] },
  keywords: ["social gathering", "meetup", "friends", "mumbai"]
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
    >
      <body 
      className="min-h-screen w-full flex flex-col px-4 sm:px-10 md:px-16 2xl:px-20 bg-background">
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-PDXT5DTP');
            `,
          }}
        />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
