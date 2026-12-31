import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import type { IEvent } from "@/model/event.model";
import { availability, locationLabel, price, when } from "@/lib/event-display";
import EventCover from "./EventCover";

export default function EventCard({ event, booked, now }: {
  event: IEvent & { _id: { toString(): string } }; booked: number; now: Date;
}) {
  return (
    <Link href={"/events/" + event._id} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border-subtle bg-card transition hover:border-primary/60 focus-visible:outline-primary">
      <div className="relative aspect-[1.82] overflow-hidden">
        <EventCover url={event.coverImageUrl} title={event.title}/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent"/>
        <time dateTime={event.startsAt.toISOString()} className="absolute top-4 left-4 grid w-14 rounded-2xl bg-black/80 py-2 text-center backdrop-blur-md">
          <span className="text-xs font-bold tracking-wider text-primary-400 uppercase">{when(event.startsAt,{month:"short"})}</span>
          <span className="text-2xl leading-7 font-semibold">{when(event.startsAt,{day:"2-digit"})}</span>
        </time>
        <span className="absolute right-4 bottom-4 max-w-[80%] truncate rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium">{event.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-3 line-clamp-2 text-xl font-semibold tracking-tight break-words">{event.title}</h3>
        <div className="mb-5 grid gap-2 text-sm text-foreground-secondary">
          <span className="flex items-center gap-2"><Clock3 size={16} className="text-primary"/>{when(event.startsAt, {weekday:"long",hour:"numeric",minute:"2-digit"})} IST</span>
          <span className="flex min-w-0 items-center gap-2"><MapPin size={16} className="shrink-0 text-primary"/><span className="truncate">{locationLabel(event)}</span></span>
        </div>
        <div className="mt-auto flex items-center gap-3 border-t border-border pt-4">
          <strong className="text-lg">{price(event.priceInPaise)}</strong>
          <span className="text-xs text-foreground-muted">{availability(event, booked, now)}</span>
          <span className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-card-active transition group-hover:bg-primary group-hover:text-black"><ArrowUpRight size={18}/></span>
        </div>
      </div>
    </Link>
  );
}
