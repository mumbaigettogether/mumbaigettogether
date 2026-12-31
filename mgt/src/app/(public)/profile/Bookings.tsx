import Link from "next/link";
import type { Types } from "mongoose";
import { ArrowUpRight, CalendarDays, Ticket } from "lucide-react";
import Booking from "@/model/booking.model";
import Event from "@/model/event.model";
import Pagination, { pageNumber } from "@/components/ui/Pagination";
import { locationLabel, price, when } from "@/lib/event-display";

const statusColors = {
  confirmed: "bg-emerald-400/10 text-emerald-300",
  pending: "bg-amber-400/10 text-amber-300",
  cancelled: "bg-red-400/10 text-red-300",
  failed: "bg-red-400/10 text-red-300",
  refunded: "bg-sky-400/10 text-sky-300",
};

export default async function Bookings({ memberId, page: requested }: { memberId: Types.ObjectId; page?: string }) {
  const filter = { user: memberId };
  const pages = Math.ceil(await Booking.countDocuments(filter) / 6);
  const page = pageNumber(requested, pages);
  const bookings = await Booking.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page-1)*6).limit(6)
    .select("event status createdAt amountInPaise paymentStatus checkedInAt").lean();
  if (!bookings.length) return (
    <div className="rounded-3xl border border-border bg-card px-6 py-12 text-center">
      <Ticket size={34} className="mx-auto mb-4 text-primary"/>
      <h2 className="text-xl font-semibold">No bookings yet</h2>
      <p className="mt-2 text-sm text-foreground-muted">Your event bookings will appear here.</p>
      <Link className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-black" href="/events">Explore events</Link>
    </div>
  );
  const events = await Event.find({ _id: { $in: bookings.map(b=>b.event) }, status: { $ne: "draft" } })
    .select("title mode venue startsAt endsAt status meetingUrl").lean();
  const byId = new Map(events.map(event=>[String(event._id), event]));
  const now = new Date();
  return <>
    <div className="space-y-4">
      {bookings.map(b => {
        const event = byId.get(String(b.event));
        const link = event && event.status !== "cancelled";
        const canJoin = b.status === "confirmed" && event?.status === "published" && event.endsAt > now;
        return (
          <article key={String(b._id)} className="rounded-3xl border border-white/10 bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className={"rounded-full px-3 py-1 text-xs font-medium capitalize " + statusColors[b.status]}>{b.status}</span>
              <strong>{price(b.amountInPaise)}</strong>
            </div>
            <h2 className="text-lg font-semibold break-words">{link
              ? <Link href={"/events/"+event._id} className="flex items-center justify-between gap-2 hover:text-primary">{event.title}<ArrowUpRight size={18} className="shrink-0"/></Link>
              : event?.title ?? "Event unavailable"}</h2>
            {event?.status === "cancelled" && <p className="text-sm text-red-300">Event cancelled</p>}
            {event && <div className="mt-2 space-y-1 text-sm text-foreground-secondary">
              <p className="flex items-center gap-2"><CalendarDays size={15}/>{when(event.startsAt)} IST</p>
              <p>{locationLabel(event)}</p>
            </div>}
            {canJoin && event.meetingUrl && <a target="_blank" rel="noreferrer" href={event.meetingUrl} className="mt-3 inline-block text-sm text-primary-400">Join virtually ↗</a>}
            <div className="mt-4 space-y-1 border-t border-dashed border-border pt-3 text-xs text-foreground-muted">
              <p>Booking ID · {String(b._id)}</p>
              <p>Booked {when(b.createdAt)} IST · Payment <span className="capitalize">{b.paymentStatus}</span></p>
              {b.checkedInAt && <p>Checked in {when(b.checkedInAt)} IST</p>}
            </div>
          </article>
        );
      })}
    </div>
    <Pagination page={page} pages={pages} href={n=>"/profile?tab=bookings&page="+n}/>
  </>;
}
