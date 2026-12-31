"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useLiveSearch } from "@/components/ui/useLiveSearch";

export default function EventSearchForm({ params }: { params: Record<string, string> }) {
  const { fields, change, apply, pending } = useLiveSearch("/events", params);
  return (
    <form action="/events" role="search" aria-busy={pending} onSubmit={e => { e.preventDefault(); apply(fields); }} className="flex max-w-md items-center rounded-full border border-white/20 bg-background/90 p-1.5 pl-5 backdrop-blur-lg focus-within:border-primary">
        {Object.entries(fields).map(([key, value]) => key !== "q" && value && <input key={key} type="hidden" name={key} value={value}/>)}
        <input aria-label="Search events" type="search" name="q" value={fields.q ?? ""} onChange={e => change("q", e.target.value)} maxLength={80} placeholder="Event, category or venue"
          className="min-w-0 flex-1 outline-none placeholder:text-foreground-muted sm:text-sm"/>
        <button aria-label="Search" className="ml-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-black transition hover:bg-primary-400 active:scale-95">{pending ? <LoaderCircle className="animate-spin" size={20}/> : <Search size={20}/>}</button>
      </form>
  );
}
