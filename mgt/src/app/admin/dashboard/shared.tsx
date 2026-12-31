import Link from "next/link";
import ListingFilters from "./ListingFilters";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isObjectIdOrHexString } from "mongoose";

export const base = "/admin/dashboard";
export type Query = { role?: string; eventId?: string; audience?: string; q?: string; filter?: string; category?: string; page?: string; days?: string; saved?: string };
export const limit = 12;
export const pageNum = (query: Query) => Math.max(1, Math.min(100000, Math.floor(Number(query.page) || 1)));
export function validId(id: string) {
  if (!isObjectIdOrHexString(id)) notFound();
  return id;
}

export const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount / 100);
export const date = (value?: Date | null, time = false) => value ? new Date(value).toLocaleString("en-IN", {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
  ...(time ? { hour: "2-digit", minute: "2-digit" } as const : {}),
}) : "—";
export const localInput = (value?: Date | null) => value ? new Date(value.getTime() + 330 * 60000).toISOString().slice(0, 16) : "";
export const name = (person?: { firstName: string; lastName?: string } | null) =>
  person ? [person.firstName, person.lastName].filter(Boolean).join(" ") : "Unavailable";

export function age(dob?: Date | null) {
  if (!dob) return null;
  const today = localInput(new Date());
  return Number(today.slice(0, 4)) - dob.getUTCFullYear() - Number(today.slice(5,10) < dob.toISOString().slice(5,10));
}

export function ageGroups(people: { dob?: Date | null }[]) {
  const values = { "Under 18": 0, "18–24": 0, "25–34": 0, "35–44": 0, "45+": 0, Unknown: 0 };
  for (const person of people) {
    const n = age(person.dob);
    values[n === null ? "Unknown" : n < 18 ? "Under 18" : n < 25 ? "18–24" : n < 35 ? "25–34" : n < 45 ? "35–44" : "45+"]++;
  }
  return values;
}

export function counts(labels: (string | undefined | null)[]) {
  const result = new Map<string, number>();
  for (const item of labels) {
    const label = item || "Unknown";
    result.set(label, (result.get(label) ?? 0) + 1);
  }
  return Object.fromEntries(result);
}

export function Heading({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return <header className="flex flex-wrap items-center justify-between gap-4">
    <div className="min-w-0"><h1>{title}</h1><p className="mt-1.5 text-foreground-muted">{subtitle}</p></div>{children}
  </header>;
}

export function Stats({ values }: { values: Record<string, number | string> }) {
  return <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
    {Object.entries(values).map(([label, total], i) => (
      <section className="panel p-4 md:p-5" key={label}>
        <div className="flex items-center gap-2 text-[13px] text-foreground-muted"><span className={"size-2 rounded-full " + ["bg-orange-500","bg-teal-500","bg-indigo-400","bg-rose-400"][i]} />{label}</div>
        <div className="mt-2 text-2xl font-semibold tracking-tight break-words tabular-nums md:text-3xl">{total.toLocaleString("en-IN")}</div>
      </section>
    ))}
  </div>;
}

export function Details({ fields }: { fields: Record<string, ReactNode> }) {
  return <dl className="panel grid gap-5 p-6 sm:grid-cols-2 xl:grid-cols-3">
    {Object.entries(fields).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || "—"}</dd></div>)}
  </dl>;
}

export function Status({ value }: { value: string }) {
  return <span className={"pill " + value}>{value}</span>;
}

export function search(query: Query) {
  return new RegExp((query.q ?? "").trim().slice(0,80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

export function personSearch(query: Query) {
  const pattern = search(query);
  return query.q ? { $or: [
    { firstName: pattern }, { lastName: pattern }, { email: pattern }, { phone: pattern },
    { $expr: { $regexMatch: { input: { $concat: ["$firstName", " ", { $ifNull: ["$lastName", ""] }] }, regex: pattern } } },
  ] } : {};
}

export function Listing({ title, columns, rows, total, query, path, filters, categories, placeholder }: {
  title: string; columns: string[]; rows: { id: string; cells: ReactNode[] }[]; total: number;
  query: Query; path: string; filters?: string[]; categories?: string[]; placeholder?: string;
}) {
  const page = pageNum(query);
  const fields = {
    ...(query.eventId ? { eventId: query.eventId } : {}),
    ...(query.days ? { days: query.days } : {}),
    ...(query.audience ? { audience: query.audience } : {}),
    ...(placeholder && query.q ? { q: query.q } : {}),
    ...(filters && query.filter ? { filter: query.filter } : {}),
    ...(categories && query.category ? { category: query.category } : {}),
  };
  const url = (n: number) => path + "?" + new URLSearchParams({ ...fields, page: String(n) });
  return <section className="panel overflow-hidden">
    <div className="flex flex-wrap items-center justify-between gap-4 p-5">
      <h2 aria-live="polite">{title} <span className="ml-1 text-sm font-normal text-foreground-muted">{total}</span></h2>
      {(placeholder || filters || categories) && <ListingFilters key={path} initial={fields} path={path}
        placeholder={placeholder} filters={filters} categories={categories}/>}
    </div>
    <div className="overflow-x-auto"><table><thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>{row.cells.map((cell, i) => <td key={columns[i]}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
    {!rows.length && <p className="p-10 text-center text-foreground-muted">No matching records.</p>}
    <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs text-foreground-muted">
      <span>{total && rows.length ? ((page - 1)*limit + 1) + "–" + ((page - 1)*limit + rows.length) : 0} of {total}</span>
      <div className="flex items-center gap-3">{page > 1 && <Link className="action" href={url(page - 1)}>Previous</Link>}
        Page {page} of {Math.max(1, Math.ceil(total / limit))}
        {total > page*limit && <Link className="action" href={url(page + 1)}>Next</Link>}</div>
    </div>
  </section>;
}

export function External({ url }: { url?: string | null }) {
  return url ? <a className="inline-flex items-center gap-1 underline" href={url} rel="noreferrer" target="_blank">Open link <ArrowUpRight size={14}/></a> : <>—</>;
}
