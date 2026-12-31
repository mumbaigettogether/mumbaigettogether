import { connection } from "next/server";
﻿import Link from "next/link";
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
    <header className="flex w-full items-center justify-between py-4 sm:py-6">
      <Link href="/" aria-label="Mumbai Get Together home"><Logo /></Link>
      <div className="hidden md:block"><Navbar /></div>
      <Suspense fallback={<span className="size-10 animate-pulse rounded-full bg-card" />}>
        <AccountLink />
      </Suspense>
    </header>
  );
}
