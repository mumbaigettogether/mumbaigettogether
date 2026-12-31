import { pageMetadata } from "@/lib/metadata";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, CalendarRange, Check, Ticket, Video } from "lucide-react";
import { connectDB } from "@/config/mongodb.config";
import Event from "@/model/event.model";
import Booking from "@/model/booking.model";
import EventCard from "@/components/ui/EventCard";
import Pagination, { pageNumber } from "@/components/ui/Pagination";
import { eventSearch, pageSize, type EventParams } from "@/lib/event-search";
import EventSearchForm from "./EventSearchForm";
import FilterSheet from "./FilterSheet";
import Skyline from "./Skyline";

export async function generateMetadata({ searchParams }: Props) {
  await connection();
  const { fields, href, page, filtered } = eventSearch(await searchParams, new Date());
  const labels = [fields.category, fields.free && "Free", fields.online && "Virtual", fields.weekend && "This weekend"].filter(Boolean);
  const current = /^\d{1,6}$/.test(page) && Number(page) > 1 ? page : "";
  const title = (fields.q ? "Event search" : [...labels, "Events in Mumbai"].join(" \u00b7 ")) + (current ? " \u00b7 Page " + current : "");
  const description = "Find upcoming " + (labels.length ? labels.join(", ") + " " : "") + "events, social meetups and activities with Mumbai Get Together.";
  return {
    ...pageMetadata(title, description, fields.q ? "/events" : href({ page: current, sort: "" })),
    ...(filtered || fields.sort ? { robots: { index: false, follow: true } } : {}),
  };
}
type Props = { searchParams: Promise<EventParams> };

function Hero({ params = {} }: { params?: Record<string,string> }) {
  return (
    <header className="relative rounded-[28px] border border-white/10 bg-[#161313]">
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <Skyline/>
        <div className="absolute inset-0 bg-gradient-to-r from-[#161313] via-[#161313]/70 to-transparent sm:via-[#161313]/30"/>
      </div>
      <div className="relative px-5 py-8 sm:px-10 sm:py-12 lg:p-14">
        <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">Explore events</h1>
        <EventSearchForm params={params}/>
      </div>
    </header>
  );
}

async function Results({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const now = new Date();
  const { fields, base, filter, order, href, page: rawPage, filtered } = eventSearch(params, now);
  await connectDB();
  const [total, categories] = await Promise.all([
    Event.countDocuments(filter),
    Event.distinct("category", base),
  ]);
  const pages = Math.ceil(total / pageSize);
  const page = pageNumber(rawPage, pages);
  const events = total ? await Event.find(filter).sort(order).skip((page-1)*pageSize).limit(pageSize).lean() : [];
  const bookings = events.length ? await Booking.aggregate<{ _id: string; count: number }>([
    { $match: { event: { $in: events.map(e=>e._id) }, status: "confirmed" } },
    { $group: { _id: "$event", count: { $sum: 1 } } },
  ]) : [];
  const booked = new Map(bookings.map(b => [String(b._id), b.count]));
  const chips = [
    { field: "weekend", label: "This weekend", icon: CalendarRange },
    { field: "free", label: "Free", icon: Ticket },
    { field: "online", label: "Virtual", icon: Video },
  ] as const;
  const options = Array.from(new Set([...categories, fields.category])).filter(Boolean).sort();
  return <>
    <Hero params={fields}/>
    <div className="event-tags sticky top-[72px] z-20 my-5 flex min-w-0 items-center gap-3 md:static md:z-auto">
      <div aria-label="Event suggestions" role="group" className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>a]:shrink-0">
        {chips.map(({ field, label, icon: Icon }) => (
          <Link key={field} href={href({ [field]: fields[field] ? "" : "1" })} aria-current={fields[field] ? "true" : undefined}
            className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2.5 text-sm transition hover:border-primary/70 aria-[current]:border-primary aria-[current]:bg-primary/10 aria-[current]:text-primary-300">
            {fields[field] ? <Check size={15}/> : <Icon size={15}/>}{label}
          </Link>
        ))}
        {options.map(category => (
          <Link key={category} href={href({category: fields.category === category ? "" : category})}
            aria-current={fields.category === category ? "true" : undefined}
            className="rounded-full border border-border bg-card px-4 py-2.5 text-sm transition hover:border-primary/70 aria-[current]:border-primary aria-[current]:bg-primary/10 aria-[current]:text-primary-300">
            {category}
          </Link>
        ))}
      </div>
      <span aria-hidden className="h-7 w-px shrink-0 bg-border"/>
      <FilterSheet key={href({})} fields={fields} categories={options}/>
    </div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-7">
      <h2 className="text-2xl font-semibold tracking-tight">{filtered ? "Search results" : "Upcoming events"} <span className="ml-1 text-base font-normal text-foreground-muted">{total}</span></h2>
      {filtered && <Link href="/events" className="text-sm text-primary-400 hover:underline">Clear filters</Link>}
    </div>
    {events.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map(event => <EventCard key={String(event._id)} event={event} now={now} booked={booked.get(String(event._id)) ?? 0}/>)}
    </div> : <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card-subtle px-6 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><CalendarDays size={27}/></span>
      <h3 className="text-xl font-semibold">{filtered ? "No matching events" : "No upcoming events yet"}</h3>
      <p className="mt-2 text-sm text-foreground-muted">{filtered ? "Try a different name, venue or filter." : "Check back here for the next Mumbai Get Together."}</p>
      {filtered && <Link className="mt-5 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-black" href="/events">See all events</Link>}
    </div>}
    <Pagination page={page} pages={pages} href={n=>href({ page: String(n) })}/>
  </>;
}

export default function Events(props: Props) {
  return <section className="mx-auto max-w-7xl py-3 [color-scheme:dark]">
    <Suspense fallback={<><Hero/><p role="status" className="py-10 text-foreground-muted">Finding events…</p></>}><Results {...props}/></Suspense>
  </section>;
}
