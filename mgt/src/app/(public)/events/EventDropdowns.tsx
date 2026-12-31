"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, ChevronDown, Search } from "lucide-react";

type Group = {
  title: string;
  active: boolean;
  options: { label: string; selected: boolean; href: string }[];
};

export default function EventDropdowns({ groups }: { groups: Group[] }) {
  return (
    <aside aria-label="Event filters"
      className="event-tags sticky top-[72px] z-20 my-5 grid max-h-[60dvh] min-w-0 grid-cols-3 gap-2 overflow-y-auto md:top-24 md:my-0 md:max-h-[calc(100dvh-7rem)] md:grid-cols-1 md:gap-3 md:self-start md:rounded-3xl md:border md:border-border md:bg-card-subtle md:p-4">
      {groups.map(group => <Dropdown key={group.title} {...group}/>)}
    </aside>
  );
}

function subscribe(refresh: () => void) {
  window.addEventListener("event-dropdown-change", refresh);
  return () => window.removeEventListener("event-dropdown-change", refresh);
}

function Dropdown({ title, active, options }: Group) {
  const key = "events:expanded:" + title;
  const expanded = useSyncExternalStore(subscribe, () => sessionStorage.getItem(key) === "1", () => false);
  const [query, setQuery] = useState("");

  function toggle() {
    if (expanded) {
      sessionStorage.removeItem(key);
      setQuery("");
    } else {
      sessionStorage.setItem(key, "1");
    }
    window.dispatchEvent(new Event("event-dropdown-change"));
  }

  const selected = options.filter(option => option.selected);
  const summary = selected.length > 1 ? selected.length + " selected" : selected[0]?.label ?? "All events";
  const matches = options.filter(option => option.label.toLowerCase().includes(query.trim().toLowerCase()));
  const panel = useId();
  return (
    <div className="contents md:block md:min-w-0">
      <div className={"relative flex min-w-0 w-full items-center justify-between rounded-2xl border pl-2 py-3 text-left transition hover:border-primary/70 focus-within:border-primary md:pl-4 " +
          (active || expanded ? "border-primary bg-card text-primary-300" : "border-border bg-card")}>
        <span className="min-w-0">
          <span className="block text-xs font-semibold md:text-sm">{title}</span>
          <span title={summary} className={"mt-1 block truncate text-xs " + (active ? "text-primary-300" : "text-foreground-muted")}>{summary}</span>
        </span>
        <button type="button" aria-expanded={expanded} aria-controls={expanded ? panel : undefined}
          aria-label={(expanded ? "Close " : "Open ") + title} onClick={toggle}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-primary aria-[expanded=false]:after:absolute aria-[expanded=false]:after:inset-0 md:size-10">
          <ChevronDown size={16} className={"transition-transform " + (expanded ? "rotate-180" : "")}/>
        </button>
      </div>
      {expanded && (
        <div id={panel} className="order-last col-span-full min-w-0 md:mt-2 rounded-2xl border border-border bg-card p-2 shadow-xl md:static md:shadow-none">
          <label className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 focus-within:border-primary">
            <Search size={15} className="shrink-0 text-foreground-muted"/>
            <input type="search" aria-label={"Search " + title} placeholder="Search options"
              value={query} onChange={event => setQuery(event.target.value)}
              className="h-10 min-w-0 flex-1 bg-transparent outline-none md:text-sm"/>
          </label>
          <div className="mt-2 max-h-[min(35dvh,16rem)] space-y-1 overflow-y-auto overscroll-contain">
            {matches.map(option => (
              <Link key={option.label} href={option.href} scroll={false} prefetch={false}
                aria-current={option.selected ? "true" : undefined}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm wrap-anywhere hover:bg-card-active aria-[current]:bg-primary/10 aria-[current]:text-primary-300">
                {option.label}{option.selected && <Check size={16} className="shrink-0"/>}
              </Link>
            ))}
            {!matches.length && <p role="status" className="p-3 text-sm text-foreground-muted">No matching options</p>}
          </div>
        </div>
      )}
    </div>
  );
}
