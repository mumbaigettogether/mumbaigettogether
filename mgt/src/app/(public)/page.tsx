import { contact } from "@/lib/contact";
﻿import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, CalendarRange, ChevronDown, Ticket, Video, Sparkles } from "lucide-react";
import { connectDB } from "@/config/mongodb.config";
import Event from "@/model/event.model";
import Booking from "@/model/booking.model";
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

async function loadUpcoming(now: Date) {
  await connectDB();
  const events = await Event.find({ status: "published", startsAt: { $gte: now } })
    .sort({ startsAt: 1, _id: 1 }).limit(3).lean();
  if (!events.length) return { events, counts: new Map<string, number>() };
  const groups = await Booking.aggregate<{_id: string; count: number}>([
    { $match: { event: { $in: events.map(event=>event._id) }, status: "confirmed" } },
    { $group: { _id: "$event", count: { $sum: 1 } } },
  ]);
  return { events, counts: new Map(groups.map(group => [String(group._id), group.count])) };
}

async function Upcoming() {
  await connection();
  const now = new Date();
  const data = await loadUpcoming(now).catch(() => null);
  if (!data) return <p className="text-foreground-secondary">The calendar is temporarily unavailable. <Link href="/events" className="text-primary-400">Try the events page</Link></p>;
  const { events, counts } = data;
  if (!events.length) return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-white/10 bg-linear-to-br from-primary/10 to-card px-6 py-8 sm:p-10">
      <div><h3 className="text-xl font-semibold">Get the next invite</h3>
        <p className="mt-2 max-w-lg leading-6 text-foreground-muted">There are no upcoming events on the calendar right now. Follow us on Instagram for new dates and meetup announcements.</p></div>
      <a className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white/10" href={contact.instagram.href} target="_blank" rel="noreferrer"><contact.instagram.Icon/>Follow MGT <ArrowUpRight size={16}/></a>
    </div>
  );
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {events.map(event => <EventCard key={String(event._id)} event={event} booked={counts.get(String(event._id)) ?? 0} now={now}/>)}
  </div>;
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[1440px] pt-4 sm:pt-6">
      <section className="relative isolate flex min-h-[540px] items-end overflow-hidden rounded-[30px] border border-white/10 bg-card md:min-h-[clamp(480px,44vw,680px)] md:items-center">
        <Image src="/mumbai-meetup.png" alt="Friends laughing together at Mumbai’s seafront at dusk" fill preload sizes="100vw"
          className="-z-20 object-cover object-[80%_center] md:object-center"/>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/60 to-transparent md:bg-linear-to-r md:from-black/95 md:via-black/35 md:to-transparent"/>
        <div className="px-5 py-9 sm:px-8 md:px-[6%] md:py-14">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[.17em] text-primary-300 uppercase"><Sparkles size={16}/>Mumbai Get Together</p>
          <h1 className="text-[clamp(2.15rem,11vw,3.5rem)] md:text-[clamp(2.7rem,5.8vw,5.75rem)] leading-[1.02] font-bold tracking-[-.055em]">Meet Mumbai.<br/><span className="text-primary-400">Make friends.</span></h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/85 lg:text-lg">Come solo or bring a friend. Join a game night, go on a trek or meet someone new over chai.</p>
          <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-6">
            <Link href="/events" className="inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-primary-400 active:scale-95">Explore events <ArrowRight size={18}/></Link>
            <Link href="/about" className="text-sm font-semibold text-white hover:text-primary-300">About us</Link>
          </div>
        </div>
      </section>
      <nav aria-label="Discover events" className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-4">
        {shortcuts.map(({ title, icon: Icon, href, tone })=>
          <Link key={href} href={href} className="group flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-card p-3 text-center text-xs font-semibold transition hover:bg-card-hover sm:flex-row sm:p-5 sm:text-left sm:text-base">
            <span className={"grid size-10 shrink-0 place-items-center rounded-full sm:size-12 " + tone}><Icon size={21}/></span>
            {title}<ArrowUpRight className="ml-auto hidden text-foreground-muted transition group-hover:text-primary sm:block" size={18}/>
          </Link>)}
      </nav>
      <section className="mt-14 sm:mt-20">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Coming up</h2>
          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary-400" href="/events">All events <ArrowRight size={17}/></Link>
        </div>
        <Suspense fallback={<div role="status" className="animate-pulse rounded-3xl bg-card p-10">Loading events…</div>}><Upcoming/></Suspense>
      </section>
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
