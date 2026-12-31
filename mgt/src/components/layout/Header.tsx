import Link from "next/link";
import { Suspense } from "react";
import { currentMember } from "@/lib/profile-auth";
import Navbar from "@/components/ui/Navbar";
import Logo from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";
import Greeting from "./Greeting";

async function AccountLink() {
  const member = await currentMember();
  if (!member) {
    return (
        <Link href="/signin" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-400 active:scale-95">
          Sign In
        </Link>
    );
  }

  const name = [member.firstName, member.lastName].filter(Boolean).join(" ");
  return (
    <Link href="/profile" aria-label={`Open profile for ${name}`}
      className="member-link order-first flex min-w-0 max-w-[calc(100%-2rem)] items-center gap-2 sm:gap-3 rounded-full transition active:scale-95 md:max-w-[calc(50%-13rem)]">
      <Avatar picture={member.picture} />
      <span className="member-greeting min-w-0 text-left whitespace-nowrap [text-shadow:0_1px_5px_#000]">
        <Greeting />
        <span className="block truncate text-base leading-snug font-semibold tracking-tight">{name}</span>
      </span>
    </Link>
  );
}

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-[72px] items-center justify-between px-4 sm:px-10 md:px-16 md:max-lg:has-[.member-link]:px-4 2xl:px-20">
      <Link href="/" className="header-logo order-first shrink-0" aria-label="Mumbai Get Together home"><Logo /></Link>
      <span data-search-dock aria-hidden className="pointer-events-none mx-2 h-12 flex-1 md:hidden" />
      <nav aria-label="Main navigation" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
        <Suspense fallback={<div className="h-10" />}><Navbar /></Suspense>
      </nav>
      <div id="home-search-slot" className="hidden" />
      <Suspense fallback={<span className="order-first size-10 animate-pulse rounded-full bg-card" />}>
        <AccountLink />
      </Suspense>
    </header>
  );
}
