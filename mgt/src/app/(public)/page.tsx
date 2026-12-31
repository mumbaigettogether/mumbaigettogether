import { contact } from "@/lib/contact";
import type { Types } from "mongoose";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, CalendarRange, ChevronDown, Ticket, Video } from "lucide-react";
import { connectDB } from "@/config/mongodb.config";
import Event, { type IEvent } from "@/model/event.model";
import Booking from "@/model/booking.model";
import User from "@/model/user.model";
import { currentMember } from "@/lib/profile-auth";
import { eventSearch } from "@/lib/event-search";
import HomeSearch from "./HomeSearch";
import TrendingCard from "./TrendingCard";
import type { Attendee } from "./Attendees";
import EventCard from "@/components/ui/EventCard";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Meetups, games and treks in Mumbai",
  "Discover Mumbai Get Together events. Meet people at game nights, join weekend treks or try a virtual meetup.", "/");

const shortcuts = [
  { title: "This weekend", icon: CalendarRange, href: "/events?weekend=1", tone: "text-primary-300 bg-primary/10" },
  { title: "Free events", icon: Ticket, href: "/events?free=1", tone: "text-emerald-300 bg-emerald-400/10" },
  { title: "Virtual meetups", icon: Video, href: "/events?online=1", tone: "text-violet-300 bg-violet-400/10" },
];

const questions = [
  ["Can I come on my own?", "Yes. Pick something you enjoy and introduce yourself to the host when you arrive. A game or a group walk is a good way to start a conversation."],
  ["Where do we meet?", "Each event page lists the venue or meeting point. For a virtual event, look for the meeting link in your confirmed booking."],
  ["Do I need to pay to join?", "Some events are free. For paid activities, check the price and what’s included on the event page before you book."],
  ["Where can I see my bookings?", "Sign in with the email you used to book and open Profile → Bookings. You’ll find your booking ID, status and event details there."],
  ["Can I cancel a booking?", "Check the event’s cancellation conditions and contact us as early as possible with your booking ID and the event name."],
];

type RankedEvent = IEvent & { _id: Types.ObjectId; booked: number };

async function discover(search: ReturnType<typeof eventSearch>) {
  await connectDB();
  const browsing = !search.filtered && !search.fields.sort;
  const [categories, events] = await Promise.all([
    Event.distinct("category", search.base),
    Event.aggregate<RankedEvent>([
      { $match: search.filter },
      { $lookup: {
        from: Booking.collection.name,
        localField: "_id", foreignField: "event",
        pipeline: [{ $match: { status: "confirmed" } }, { $count: "total" }],
        as: "attendance",
      } },
      { $set: { booked: { $ifNull: [{ $first: "$attendance.total" }, 0] }, sample: { $ifNull: ["$isSample", false] } } },
      { $sort: browsing ? { sample: 1, booked: -1, startsAt: 1, _id: 1 } : search.order },
      { $limit: browsing ? 3 : 6 },
      { $project: { title: 1, category: 1, coverImageUrl: 1, startsAt: 1, mode: 1, venue: 1, isSample: 1,
        capacity: 1, registrationClosesAt: 1, priceInPaise: 1, booked: 1 } },
    ]),
  ]);

  const attendees = new Map<string, Attendee[]>();
  const ids = events.filter(event => event.booked > 0).map(event => event._id);
  if (ids.length && await currentMember()) {
    // Only send the display fields to signed-in members, never the booking or contact records.
    const rows = await Booking.aggregate<Attendee & { event: Types.ObjectId }>([
      { $match: { event: { $in: ids }, status: "confirmed" } },
      { $sort: { createdAt: -1, _id: 1 } },
      { $lookup: { from: User.collection.name, localField: "user", foreignField: "_id",
        pipeline: [{ $project: { _id: 0, firstName: 1, picture: 1 } }], as: "member" } },
      { $unwind: { path: "$member", preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, event: 1, firstName: { $ifNull: ["$member.firstName", "Member"] }, picture: "$member.picture" } },
    ]);
    for (const { event, firstName, picture } of rows) {
      const key = String(event);
      const people = attendees.get(key) ?? [];
      people.push({ firstName, picture });
      attendees.set(key, people);
    }
  }
  return { categories: categories.sort(), events, attendees, browsing };
}

async function Discovery({ searchParams }: PageProps<"/">) {
  await connection();
  const now = new Date();
  const search = eventSearch(await searchParams, now);
  const data = await discover(search).catch(() => null);
  return <>
    <HomeSearch initial={search.fields} categories={data?.categories ?? []}/>
    <section className="mt-5 sm:mt-8">
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
          {search.filtered || search.fields.sort ? "Search results" : "Trending near you"}
        </h1>
        <Link className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-400 hover:underline" href={search.href({})}>
          See all <ArrowRight size={16}/>
        </Link>
      </div>
      {!data ? <p role="status" className="text-foreground-secondary">The calendar is temporarily unavailable. <Link href="/events" className="text-primary-400">Try the events page</Link></p>
        : data.events.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.events.map(event => <TrendingCard key={String(event._id)} event={event} now={now}
            people={data.attendees.get(String(event._id)) ?? []}/>)}
        </div>
        : data.browsing ? <EmptyCalendar/> : <div className="rounded-3xl border border-dashed border-border bg-card-subtle p-8 text-center">
          <p>No matching events.</p>
          <Link href="/" className="mt-2 inline-block text-sm text-primary-300 underline">Clear search and filters</Link>
        </div>}
    </section>
    <Shortcuts/>
    {data?.browsing && !!data.events.length && <Suspense fallback={null}>
      <Upcoming now={now} exclude={data.events.map(event => event._id)}/>
    </Suspense>}
  </>;
}

async function loadUpcoming(now: Date, exclude: Types.ObjectId[]) {
  await connectDB();
  const events = await Event.find({ _id: { $nin: exclude }, status: "published", startsAt: { $gte: now } })
    .sort({ startsAt: 1, _id: 1 }).limit(3).lean();
  if (!events.length) return { events, counts: new Map<string, number>() };
  const groups = await Booking.aggregate<{_id: string; count: number}>([
    { $match: { event: { $in: events.map(event=>event._id) }, status: "confirmed" } },
    { $group: { _id: "$event", count: { $sum: 1 } } },
  ]);
  return { events, counts: new Map(groups.map(group => [String(group._id), group.count])) };
}

async function Upcoming({ now, exclude }: { now: Date; exclude: Types.ObjectId[] }) {
  const data = await loadUpcoming(now, exclude).catch(() => null);
  if (!data?.events.length) return null;
  const { events, counts } = data;
  return (
      <section className="mt-14 sm:mt-20">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Coming up</h2>
          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary-400" href="/events">All events <ArrowRight size={17}/></Link>
        </div>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {events.map(event => <EventCard key={String(event._id)} event={event} booked={counts.get(String(event._id)) ?? 0} now={now}/>)}
    </div>
  </section>
  );
}

function EmptyCalendar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-white/10 bg-linear-to-br from-primary/10 to-card px-6 py-8 sm:p-10">
      <div><h3 className="text-xl font-semibold">Get the next invite</h3>
        <p className="mt-2 max-w-lg leading-6 text-foreground-muted">There are no upcoming events on the calendar right now. Follow us on Instagram for new dates and meetup announcements.</p></div>
      <a className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white/10" href={contact.instagram.href} target="_blank" rel="noreferrer"><contact.instagram.Icon/>Follow MGT <ArrowUpRight size={16}/></a>
    </div>
  );
}

function Shortcuts() {
  return (
      <nav aria-label="Discover events" className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-4">
        {shortcuts.map(({ title, icon: Icon, href, tone })=>
          <Link key={href} href={href} className="group flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-card p-3 text-center text-xs font-semibold transition hover:bg-card-hover sm:flex-row sm:p-5 sm:text-left sm:text-base">
            <span className={"grid size-10 shrink-0 place-items-center rounded-full sm:size-12 " + tone}><Icon size={21}/></span>
            {title}<ArrowUpRight className="ml-auto hidden text-foreground-muted transition group-hover:text-primary sm:block" size={18}/>
          </Link>)}
      </nav>
  );
}

export default function Home(props: PageProps<"/">) {
  return (
    <div className="home-page mx-auto max-w-[1440px] [color-scheme:dark]">
      <Suspense fallback={<div role="status" className="animate-pulse rounded-3xl bg-card p-10">Loading meetups...</div>}>
        <Discovery {...props}/>
      </Suspense>
      <section className="mt-16 grid gap-8 border-t border-border-subtle pt-12 lg:mt-24 lg:grid-cols-[2fr_3fr] lg:pt-16" id="faq">
        <div>
          <p className="mb-3 text-xs font-bold tracking-[.2em] text-primary-400">FAQ</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">First time joining us?</h2>
          <Link className="mt-5 inline-flex items-center gap-2 text-foreground-secondary hover:text-primary" href="/contact">Ask us a question <ArrowUpRight size={17}/></Link>
        </div>
        <div className="divide-y divide-border">
          {questions.map(([question, answer])=><details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">{question}<ChevronDown size={19} className="shrink-0 text-primary transition group-open:rotate-180"/></summary>
            <p className="max-w-xl pb-5 leading-7 text-foreground-muted">{answer}</p>
          </details>)}
        </div>
      </section>
    </div>
  );
}
