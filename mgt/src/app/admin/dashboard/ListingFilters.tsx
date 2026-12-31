"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useLiveSearch } from "@/components/ui/useLiveSearch";

type Props = {
  path: string;
  initial: Record<string, string>;
  placeholder?: string;
  filters?: string[];
  categories?: string[];
};

export default function ListingFilters({ path, initial, placeholder, filters, categories }: Props) {
  const { fields, change, apply, pending } = useLiveSearch(path, initial);
  const Icon = pending ? LoaderCircle : Search;
  return (
    <form role="search" action={path} aria-busy={pending} className="flex w-full max-w-full flex-wrap gap-2 sm:w-auto"
      onSubmit={e => { e.preventDefault(); apply(fields); }}>
      {placeholder && <div className="relative min-w-0 max-w-full flex-[1_1_150px] sm:w-56 sm:flex-none">
        <Icon aria-hidden size={16} className={"pointer-events-none absolute top-3.5 left-3 text-foreground-muted " + (pending ? "animate-spin" : "")}/>
        <input type="search" aria-label={placeholder} name="q" placeholder={placeholder} style={{ paddingLeft: 36 }}
          value={fields.q ?? ""} maxLength={80} onChange={e => change("q", e.target.value)}/>
      </div>}
      {categories && <div className="max-w-full sm:max-w-52">
        <select aria-label="Category" name="category" value={fields.category ?? ""} onChange={e => change("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
      </div>}
      {filters && <div>
        <select aria-label="Filter" name="filter" value={fields.filter ?? ""} onChange={e => change("filter", e.target.value)}>
          <option value="">All</option>
          {filters.map(f => <option key={f} value={f}>{f[0].toUpperCase() + f.slice(1).replaceAll("-", " ")}</option>)}
        </select>
      </div>}
      {Object.values(fields).some(Boolean) && <button type="button" className="action" onClick={() => apply({})}>Reset</button>}
    </form>
  );
}
