"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useLiveSearch } from "@/components/ui/useLiveSearch";
import FilterSheet from "./events/FilterSheet";
import type { eventSearch } from "@/lib/event-search";

type Fields = ReturnType<typeof eventSearch>["fields"];

export default function HomeSearch({ initial, categories }: { initial: Fields; categories: string[] }) {
  const { fields, pending, change, apply } = useLiveSearch("/", initial);
  return (
    <div className="home-search sticky top-[72px] z-20 flex items-center gap-3 py-2">
      <form role="search" action="/" aria-busy={pending} onSubmit={e => { e.preventDefault(); apply(fields); }}
        className="flex h-12 min-w-0 flex-1 items-center rounded-full border border-white/15 bg-card/95 pr-4 backdrop-blur-xl focus-within:border-primary">
        {Object.entries(fields).map(([key, value]) => key !== "q" && value && <input key={key} type="hidden" name={key} value={value}/>)}
        <button aria-label="Search meetups" className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full text-foreground-muted hover:text-primary">
          {pending ? <LoaderCircle className="animate-spin" size={19}/> : <Search size={19}/>}
        </button>
        <input type="search" aria-label="Search meetups" placeholder="Search meetups" maxLength={80} name="q"
          value={fields.q ?? ""} onChange={event => change("q", event.target.value)}
          className="min-w-0 flex-1 outline-none placeholder:text-foreground-secondary"/>
      </form>
      <FilterSheet home fields={{...initial, q: fields.q ?? ""}} categories={categories}/>
    </div>
  );
}
