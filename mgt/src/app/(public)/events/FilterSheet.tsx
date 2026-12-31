"use client";

import { useRef } from "react";
import Link from "next/link";
import { Check, SlidersHorizontal, X } from "lucide-react";

type Fields = { q: string; category: string; sort: string; free: string; online: string; weekend: string };

export default function FilterSheet({ fields, categories, home = false }: { fields: Fields; categories: string[]; home?: boolean }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const active = !!(fields.category || fields.sort || (home && (fields.weekend || fields.online || fields.free)));
  const path = home ? "/" : "/events";
  const choice = "flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card-elevated px-4 py-2.5 text-sm has-checked:border-primary has-checked:bg-primary/10 has-checked:text-primary-300 has-focus-visible:outline-2 has-focus-visible:outline-primary";
  return <>
    <button type="button" aria-label="Filter and sort events" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}
      className={"relative grid shrink-0 cursor-pointer place-items-center transition active:scale-95 " + (home
        ? "size-12 rounded-2xl bg-primary text-background hover:bg-primary-400"
        : "size-11 rounded-full bg-card-active hover:bg-card-overlay")}>
      <SlidersHorizontal size={19}/>
      {active && <span className="absolute top-0 right-0 size-3 rounded-full border-2 border-background bg-primary-200"/>}
    </button>
    <dialog ref={sheet} aria-labelledby="filter-title" onClick={e => {
      if (e.target === e.currentTarget) e.currentTarget.close();
    }} onClose={e => e.currentTarget.querySelector("form")?.reset()}
      className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[28px] border border-border bg-card text-foreground shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm">
      <form action={path} className="space-y-6 px-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div>
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-strong"/>
          <div className="flex items-center justify-between">
            <h2 id="filter-title" className="text-xl font-semibold">Filter &amp; sort</h2>
            <button type="button" className="grid size-10 cursor-pointer place-items-center rounded-full bg-card-active" aria-label="Close filters" onClick={() => sheet.current?.close()}><X size={18}/></button>
          </div>
        </div>
        {fields.q && <input type="hidden" name="q" value={fields.q}/>}
        <label className="grid gap-2 text-sm font-semibold">Category
          <select className="h-12 rounded-xl border border-border bg-card-inset px-3 font-normal focus:outline-primary" name="category" defaultValue={fields.category}>
            <option value="">All categories</option>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
        </label>
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Show only</legend>
          <div className="flex flex-wrap gap-2">
            {(["weekend", "free", "online"] as const).map(key => (
              <label key={key} className={choice}>
                <input className="peer sr-only" type="checkbox" name={key} value="1" defaultChecked={!!fields[key]}/>
                <Check className="hidden peer-checked:block" size={15}/>
                {{ weekend: "This weekend", free: "Free", online: "Virtual" }[key]}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-semibold">Sort by</legend>
          {Object.entries({ "": "Soonest first", low: "Lowest price", high: "Highest price" }).map(([value,label]) => (
            <label key={value} className="flex cursor-pointer items-center justify-between border-b border-border-subtle py-3 text-sm">
              {label}<input type="radio" className="size-4 accent-primary" name="sort" value={value} defaultChecked={fields.sort === value}/>
            </label>
          ))}
        </fieldset>
        <div className="flex items-center gap-6">
          <Link href={fields.q ? path + "?q=" + encodeURIComponent(fields.q) : path} onClick={() => sheet.current?.close()} className="text-sm underline underline-offset-4">Reset filters</Link>
          <button type="submit" className="h-12 flex-1 cursor-pointer rounded-full bg-primary text-sm font-semibold text-background transition active:scale-95">Apply filters</button>
        </div>
      </form>
    </dialog>
  </>;
}
