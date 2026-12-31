import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Mumbai Get Together", template: "%s | MGT" },
  description: "Welcome to Mumbai Get Together.",
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col pt-[72px] pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-foreground md:pb-0">
      <Header />
      <main className="w-full flex-1">{children}</main>
      <Footer />
      <Suspense fallback={null}><MobileNav /></Suspense>
    </div>
  );
}
