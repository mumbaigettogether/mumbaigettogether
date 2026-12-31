import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import EventCover from "@/components/ui/EventCover";
import { availability, locationLabel, price, when } from "@/lib/event-display";
import type { IEvent } from "@/model/event.model";
import Attendees, { type Attendee } from "./Attendees";
import SaveEvent from "./SaveEvent";

type Props = {
  event: IEvent & { _id: { toString(): string }; booked: number };
  now: Date;
  people: Attendee[];
};

export default function TrendingCard({ event, people, now }: Props) {
  const id = String(event._id);
  const href = "/events/" + id;
  const status = availability(event, event.booked, now);
  const closed = event.isSample || status === "Sold out" || status === "Registration closed";
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-card shadow-lg transition hover:border-primary/50">
      <div className="relative aspect-[2.15] overflow-hidden bg-card-inset">
        <EventCover url={event.coverImageUrl} title={event.title}/>
        <span className="absolute top-3 left-3 max-w-[70%] truncate rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-primary-200 backdrop-blur-lg">{event.category}</span>
        <SaveEvent id={id} title={event.title}/>
      </div>
      <div className="flex grow flex-col p-4 sm:p-5">
        <h2 className="mb-2 text-lg leading-tight font-semibold tracking-tight break-words sm:text-xl">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-primary">{event.title}</Link>
        </h2>
        <div className="mb-4 flex min-w-0 items-center gap-3 text-xs text-foreground-secondary sm:text-sm">
          <time dateTime={event.startsAt.toISOString()} className="flex shrink-0 items-center gap-1.5">
            <CalendarDays size={15}/>{when(event.startsAt, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
          </time>
          <span className="flex min-w-0 items-center gap-1"><MapPin size={15} className="shrink-0"/><span className="truncate">{locationLabel(event)}</span></span>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <Attendees people={people} total={event.booked} title={event.title}/>
          <span className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition group-hover:bg-primary-400">
            {closed ? status : "View · " + price(event.priceInPaise)}
          </span>
        </div>
      </div>
    </article>
  );
}
