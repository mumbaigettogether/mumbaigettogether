import { connection } from "next/server";
import { pageMetadata } from "@/lib/metadata";
import { cache, Suspense } from "react";
import { isObjectIdOrHexString } from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, CalendarPlus, MapPin, UsersRound } from "lucide-react";
import { connectDB } from "@/config/mongodb.config";
import Event from "@/model/event.model";
import Booking from "@/model/booking.model";
import EventCover from "@/components/ui/EventCover";
import { availability, locationLabel, price, when } from "@/lib/event-display";

type Props = { params: Promise<{ id: string }> };

function calendarDate(value: Date) {
  return value.toISOString().replace(/[-:]/g, "").replace(".000", "");
}

const getEvent = cache(async (id: string) => {
  await connection();
  if (!isObjectIdOrHexString(id)) notFound();
  await connectDB();
  const event = await Event.findOne({ _id: id, status: { $in: ["published", "completed"] } }).lean();
  if (!event) notFound();
  return event;
});

export async function generateMetadata({ params }: Props) {
  const event = await getEvent((await params).id);
  const summary = [when(event.startsAt) + " IST", locationLabel(event), price(event.priceInPaise),
    event.description.replace(/\s+/g, " ").trim()].join(" \u00b7 ").slice(0, 165);
  return pageMetadata(event.title, summary, "/events/" + event._id, {
    id: String(event._id), updatedAt: event.updatedAt, cover: event.coverImageUrl,
  });
}

async function Details({ params }: Props) {
  const { id } = await params;
  const event = await getEvent(id);
  const now = new Date();
  const booked = await Booking.countDocuments({ event: event._id, status: "confirmed" });
  const venue = locationLabel(event);
  const upcoming = event.status === "published" && event.startsAt > now;
  const calendar = new URLSearchParams({
    action: "TEMPLATE", text: event.title, location: event.venue?.address || venue,
    dates: calendarDate(event.startsAt) + "/" + calendarDate(event.endsAt),
  });
  return (
    <article className="grid items-start gap-7 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-card"><EventCover url={event.coverImageUrl} title={event.title}/></div>
      <div className="min-w-0 space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium text-primary-400">{event.category} · <span className="capitalize">{event.mode === "online" ? "Virtual" : event.mode}</span></p>
          <h1 className="text-3xl font-bold tracking-tight break-words md:text-4xl">{event.title}</h1>
        </div>
        <div className="space-y-5 text-sm">
          <div className="flex gap-3"><CalendarDays size={20} className="shrink-0 text-primary"/><div>
            <p>{when(event.startsAt)} IST</p>
            <p className="mt-1 text-foreground-muted">Ends {when(event.endsAt)} IST</p>
          </div></div>
          <div className="flex gap-3"><MapPin size={20} className="shrink-0 text-primary"/><div>
            <p>{venue}</p>
            {event.venue?.address && event.venue.name && <p className="mt-1 text-foreground-muted">{event.venue.address}</p>}
            {event.venue?.mapUrl && <a target="_blank" rel="noreferrer" className="mt-1 block text-primary-400" href={event.venue.mapUrl}>View map ↗</a>}
          </div></div>
          <p className="flex items-center gap-3"><UsersRound size={20} className="text-primary"/>
            {upcoming ? availability(event, booked, now) : event.endsAt <= now || event.status === "completed" ? "Event ended" : "In progress"}
          </p>
        </div>
        <div className="border-t border-border pt-5">
          <p className="text-2xl font-semibold">{price(event.priceInPaise)}</p>
          {upcoming && !event.isSample && event.registrationClosesAt && <p className="mt-1 text-sm text-foreground-muted">Registration deadline · {when(event.registrationClosesAt)} IST</p>}
          {upcoming && !event.isSample && <a className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-black transition active:scale-95" target="_blank" rel="noreferrer" href={"https://calendar.google.com/calendar/render?" + calendar}>
            <CalendarPlus size={18}/>Add to Google Calendar
          </a>}
        </div>
      </div>
      <div className="min-w-0 lg:col-span-2"><h2 className="mb-3 text-xl font-semibold">About this event</h2><p className="max-w-3xl leading-7 whitespace-pre-wrap text-foreground-secondary">{event.description}</p></div>
    </article>
  );
}

export default function EventPage(props: Props) {
  return <section className="mx-auto max-w-6xl py-4">
    <Link href="/events" className="mb-7 inline-flex items-center gap-2 text-sm text-foreground-secondary hover:text-primary"><ArrowLeft size={17}/>All events</Link>
    <Suspense fallback={<p role="status">Loading event…</p>}><Details {...props}/></Suspense>
  </section>;
}
