import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from "next";
import "./globals.css";
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: "Mumbai Get Together",
  description: "Mumbai Social gathering platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
    >
      <body 
      className="min-h-screen w-full flex flex-col px-4 sm:px-10 md:px-16 2xl:px-20">
        <Header />
        <main
        className="w-full flex-1">
          {children}
        </main>
        <Footer />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
