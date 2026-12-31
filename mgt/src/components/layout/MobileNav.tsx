"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, Search, X } from "lucide-react";

export default function MobileNav() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  return (
    <nav aria-label="Mobile navigation" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 bg-gradient-to-t from-background via-background/90 to-transparent px-4 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] text-foreground md:hidden">
      <div className="pointer-events-auto flex rounded-full border border-white/10 bg-card-elevated/95 p-1.5 shadow-xl backdrop-blur-xl">
        {[{ href: "/", label: "Home", Icon: House }, { href: "/events", label: "Events", Icon: CalendarDays }].map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}
            className="flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-foreground-secondary transition active:scale-95 aria-[current]:bg-primary aria-[current]:text-background">
            <Icon size={18} />{label}
          </Link>
        ))}
      </div>
      <button type="button" aria-label="Search events" aria-haspopup="dialog"
        onClick={() => { dialog.current?.showModal(); input.current?.focus(); }}
        className="pointer-events-auto grid size-14 shrink-0 place-items-center rounded-full border border-white/15 bg-card-elevated shadow-lg transition active:scale-95">
        <Search size={23} />
      </button>
      <dialog ref={dialog} aria-labelledby="search-heading" onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }} className="pointer-events-auto m-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-md rounded-3xl border border-border bg-card text-foreground shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm">
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="search-heading" className="text-lg font-semibold">Search events</h2>
            <button type="button" aria-label="Close search" onClick={() => dialog.current?.close()} className="p-2"><X size={20}/></button>
          </div>
          <form action="/events" role="search" className="flex gap-2" onSubmit={() => dialog.current?.close()}>
            <input ref={input} name="q" type="search" aria-label="Event, category or venue" placeholder="Event, category or venue" maxLength={80}
              className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-4 focus:outline-primary"/>
            <button aria-label="Run search" className="grid size-12 place-items-center rounded-full bg-primary text-black"><Search size={20}/></button>
          </form>
          <Link href="/events" onClick={() => dialog.current?.close()} className="mt-4 inline-block text-sm text-primary-400">Browse all events →</Link>
        </div>
      </dialog>
    </nav>
  );
}
