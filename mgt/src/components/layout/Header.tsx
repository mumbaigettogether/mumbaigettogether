import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import Navbar from "@/components/ui/Navbar";
import Logo from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";

async function AccountLink() {
  await connection();
  const session = await auth();
  return session?.memberId ? (
    <Link href="/profile" aria-label="Open profile" className="rounded-full transition active:scale-95">
      <Avatar picture={session.google?.picture || session.user?.image} />
    </Link>
  ) : (
    <Link href="/signin" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-400 active:scale-95">
      Sign In
    </Link>
  );
}

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-[72px] items-center justify-between px-4 sm:px-10 md:px-16 2xl:px-20">
      <Link href="/" aria-label="Mumbai Get Together home"><Logo /></Link>
      <span data-search-dock aria-hidden className="pointer-events-none mx-2 h-12 flex-1 md:hidden" />
      <nav aria-label="Main navigation" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
        <Suspense fallback={<div className="h-10" />}><Navbar /></Suspense>
      </nav>
      <Suspense fallback={<span className="size-10 animate-pulse rounded-full bg-card" />}>
        <AccountLink />
      </Suspense>
    </header>
  );
}
