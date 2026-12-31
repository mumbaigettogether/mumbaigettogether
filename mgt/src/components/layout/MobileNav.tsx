"use client";

import { useLiveSearch } from "@/components/ui/useLiveSearch";
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CalendarDays, House, Search, X } from "lucide-react";

export default function MobileNav() {
  const path = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const searching = searchOpen || (path === "/events" && !!query);
  const active = searching ? null : path === "/" ? 0 : path.startsWith("/events") ? 1 : null;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const initial = path === "/events" ? Object.fromEntries(
    ["q", "category", "free", "online", "weekend", "sort"].map(key => [key, params.get(key) ?? ""])
  ) : {};
  const search = useLiveSearch("/events", initial, () => dialog.current?.close());

  return (
    <nav aria-label="Mobile navigation" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 bg-gradient-to-t from-background via-background/90 to-transparent px-4 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] text-foreground md:hidden">
      <div className="mobile-glass pointer-events-auto relative isolate flex rounded-full p-1.5">
        <span aria-hidden className="glass-selection absolute top-1.5 left-1.5 -z-10 h-12 w-16 rounded-full"
          style={{ opacity: active === null ? 0 : 1, transform: "translateX(" + (active === 1 || path.startsWith("/events") ? 100 : 0) + "%)" }}/>
        {[{ href: "/", label: "Home", Icon: House }, { href: "/events", label: "Events", Icon: CalendarDays }].map(({ href, label, Icon }, i) => (
          <Link key={href} href={href} aria-label={label} aria-current={active === i ? "page" : undefined}
            className="grid h-12 w-16 place-items-center rounded-full text-white transition duration-300 active:scale-90 aria-[current]:text-black">
            <Icon aria-hidden size={23} strokeWidth={active === i ? 2.5 : 1.9}/>
          </Link>
        ))}
      </div>
      <button type="button" aria-label="Search events" aria-haspopup="dialog" aria-expanded={searchOpen}
        aria-current={searching ? "page" : undefined}
        onClick={() => { setSearchOpen(true); dialog.current?.showModal(); input.current?.focus(); }}
        className="mobile-glass pointer-events-auto grid size-[60px] shrink-0 place-items-center rounded-full transition active:scale-90">
        <Search aria-hidden size={23} />
      </button>
      <dialog ref={dialog} onClose={() => { search.cancel(); setSearchOpen(false); }} aria-labelledby="search-heading" onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }} className="pointer-events-auto m-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-md rounded-3xl border border-border bg-card text-foreground shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm">
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="search-heading" className="text-lg font-semibold">Search events</h2>
            <button type="button" aria-label="Close search" onClick={() => dialog.current?.close()} className="p-2"><X size={20}/></button>
          </div>
          <form action="/events" role="search" className="flex gap-2" onSubmit={e => { e.preventDefault(); search.apply(search.fields); }}>
            <input value={search.fields.q ?? ""} onChange={e => search.change("q", e.target.value)} ref={input} name="q" type="search" aria-label="Event, category or venue" placeholder="Event, category or venue" maxLength={80}
              className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-4 focus:outline-primary"/>
            <button aria-label="Run search" className="grid size-12 place-items-center rounded-full bg-primary text-black"><Search size={20}/></button>
          </form>
          <Link href="/events" onClick={() => dialog.current?.close()} className="mt-4 inline-block text-sm text-primary-400">Browse all events →</Link>
        </div>
      </dialog>
    </nav>
  );
}
