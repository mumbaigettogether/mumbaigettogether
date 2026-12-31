import { adminCache } from "@/lib/admin-cache";
import Event, { type IEvent } from "@/model/event.model";
import Booking from "@/model/booking.model";
import Admin from "@/model/admin.model";
import User from "@/model/user.model";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { ageGroups, base, counts, date, Details, External, Heading, limit, Listing, localInput, money, name, pageNum, Query, personSearch, search, Stats, Status, validId } from "./shared";
import EditForm from "./EditForm";
import DeleteRecord from "./DeleteRecord";
import Chart from "./Chart";

const statuses = ["draft", "published", "completed", "cancelled"];
const path = base + "/events";

export async function Events({ query }: { query: Query }) {
  const filter = {
    ...(statuses.includes(query.filter ?? "") && { status: query.filter as IEvent["status"] }),
    ...(query.category && { category: query.category }),
    ...(query.q && { $or: [{ title: search(query) }, { category: search(query) }] }),
  };
  const { events, groups, categories } = await adminCache("events", "list",
    [query.q ?? "", query.filter ?? "", query.category ?? "", pageNum(query)], async () => {
      const [events, groups, categories] = await Promise.all([
        Event.find(filter).select("title category mode startsAt createdBy capacity priceInPaise status")
          .sort({ startsAt: -1, _id: -1 }).skip((pageNum(query) - 1) * limit).limit(limit).lean(),
        Event.aggregate<{ _id: string; total: number }>([
          { $match: filter },
          { $group: { _id: "$status", total: { $sum: 1 } } },
        ]),
        Event.distinct("category"),
      ]);
      return { events, groups, categories };
    });
  const total = groups.reduce((sum, group) => sum + group.total, 0);
  const options = Array.from(new Set([...categories, query.category ?? ""])).filter(Boolean).sort();
  const [admins, participants] = await Promise.all([
    Admin.find({ _id: { $in: events.map(e => e.createdBy) } }).select("firstName lastName").lean(),
    Booking.aggregate<{ _id: string; count: number }>([
      { $match: { event: { $in: events.map(e => e._id) }, status: "confirmed" } },
      { $group: { _id: "$event", count: { $sum: 1 } } },
    ]),
  ]);
  const stat = (status: string) => groups.find(g => g._id === status)?.total ?? 0;
  return <>
    <Heading title="Events" subtitle="Manage the calendar, registrations and attendance.">
      <Link className="action primary" href={path + "/new"}><Plus size={17}/>Create event</Link>
    </Heading>
    <Stats values={{ "Total events": total, Published: stat("published"), Drafts: stat("draft"), Completed: stat("completed") }} />
    <Listing title="Events" path={path} query={query} total={total} filters={statuses} categories={options} placeholder="Title or category"
      columns={["Event", "Starts · IST", "Created by", "Seats filled", "Price", "Status"]}
      rows={events.map(event => ({
        id: String(event._id), cells: [
          <Link key="event" href={path + "/" + event._id}>{event.title}<span className="block text-xs font-normal text-foreground-muted">{event.category} · {event.mode === "online" ? "virtual" : event.mode}</span></Link>,
          date(event.startsAt, true), name(admins.find(a => a._id.equals(event.createdBy))),
          (participants.find(p => event._id.equals(p._id))?.count ?? 0) + " / " + event.capacity,
          event.priceInPaise ? money(event.priceInPaise) : "Free", <Status key="status" value={event.status} />,
        ],
      }))} />
  </>;
}

function loadEvent(id: string) {
  return adminCache("events", "detail", [validId(id)], async () =>
    Event.findById(id).select("+meetingUrl").lean());
}

export async function EventEditor({ id }: { id?: string }) {
  const event = id ? await loadEvent(id) : null;
  if (id && !event) notFound();
  return <>
    <Heading title={event ? "Edit event" : "Create event"} subtitle="All times are in India Standard Time. Prices are per participant.">
      <Link href={id ? path + "/" + id : path} className="action">Cancel</Link>
    </Heading>
    <div className="panel p-6">
      <EditForm action="event" id={id} submit={id ? "Save changes" : "Create event"}>
        <div className="grid gap-5 sm:grid-cols-2">
          <label>Event title<input name="title" required maxLength={150} defaultValue={event?.title} /></label>
          <label>Category<input name="category" required defaultValue={event?.category} placeholder="Trek, workshop, social…" /></label>
          <label className="sm:col-span-2">Description<textarea rows={4} name="description" required defaultValue={event?.description} /></label>
          <label>Cover image URL<input type="url" name="coverImageUrl" defaultValue={event?.coverImageUrl ?? ""} /></label>
          <label>Status<select name="status" defaultValue={event?.status ?? "draft"}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Start<input type="datetime-local" name="startsAt" required defaultValue={localInput(event?.startsAt)} /></label>
          <label>End<input type="datetime-local" name="endsAt" required defaultValue={localInput(event?.endsAt)} /></label>
          <label>Registration closes<input type="datetime-local" name="registrationClosesAt" defaultValue={localInput(event?.registrationClosesAt)} /></label>
          <label>Mode<select name="mode" defaultValue={event?.mode}><option>offline</option><option value="online">Virtual</option><option>hybrid</option></select></label>
          <label>Venue name<input name="venue" defaultValue={event?.venue?.name ?? ""} /></label>
          <label>Address · offline and hybrid<input name="address" defaultValue={event?.venue?.address ?? ""} /></label>
          <label>Map URL<input type="url" name="mapUrl" defaultValue={event?.venue?.mapUrl ?? ""} /></label>
          <label>Meeting URL · virtual and hybrid<input type="url" name="meetingUrl" defaultValue={event?.meetingUrl ?? ""} /></label>
          <label>Capacity<input type="number" min="1" step="1" name="capacity" required defaultValue={event?.capacity} /></label>
          <label>Price in ₹ · 0 for free<input type="number" min="0" step="0.01" name="price" required defaultValue={(event?.priceInPaise ?? 0)/100} /></label>
        </div>
      </EditForm>
    </div>
  </>;
}

export async function EventDetails({ id, query }: { id: string; query: Query }) {
  const event = await loadEvent(id);
  if (!event) notFound();
  const [creator, reservations] = await Promise.all([
    Admin.findById(event.createdBy).select("firstName lastName").lean(),
    Booking.find({ event: id, status: "confirmed",
      ...(query.filter === "checked-in" && { checkedInAt: { $ne: null } }),
      ...(query.filter === "not-checked-in" && { checkedInAt: null }),
    }).sort({ createdAt: -1 }).lean(),
  ]);
  const people = await User.find({ _id: { $in: reservations.map(b => b.user) }, ...personSearch(query) }).select("firstName lastName gender dob email phone").lean();
  const byId = new Map(people.map(p => [String(p._id), p]));
  const bookings = query.q ? reservations.filter(b => byId.has(String(b.user))) : reservations;
  const start = (pageNum(query)-1)*limit;
  return <>
    <Heading title={event.title} subtitle={event.category + " · " + (event.mode === "online" ? "virtual" : event.mode)}>
      <div className="flex gap-2">
        <Link href={base + "/reports?eventId=" + id} className="action">View report</Link>
        <Link href={path + "/" + id + "/edit"} className="action primary"><Pencil size={15}/>Edit event</Link>
      </div>
    </Heading>
    <div className="panel space-y-4 p-5">
      <Status value={event.status} />
      <p className="leading-6 whitespace-pre-wrap">{event.description}</p>
    </div>
    <Details fields={{
      "Created by": name(creator), Created: date(event.createdAt, true), Updated: date(event.updatedAt,true),
      "Start · IST": date(event.startsAt,true), "End · IST": date(event.endsAt,true),
      "Registration closes": date(event.registrationClosesAt,true),
      Venue: event.venue?.name, Address: event.venue?.address, Map: <External url={event.venue?.mapUrl} />,
      Meeting: <External url={event.meetingUrl}/>, Cover: <External url={event.coverImageUrl}/>,
      Price: event.priceInPaise ? money(event.priceInPaise) : "Free",
    }} />
    <Stats values={{ Participants: bookings.length, Capacity: event.capacity, "Checked in": bookings.filter(b=>b.checkedInAt).length,
      "Captured · confirmed": money(bookings.filter(b=>b.paymentStatus === "captured").reduce((n,b)=>n+b.amountInPaise,0)) }} />
    <div className="grid gap-4 xl:grid-cols-2">
      <Chart title="Participant ages" values={ageGroups(people)} />
      <Chart title="Participant gender" values={counts(people.map(p=>p.gender))} />
    </div>
    <Listing title="Confirmed participants" placeholder="Search participants" filters={["checked-in", "not-checked-in"]} path={path + "/" + id} query={query} total={bookings.length}
      columns={["Member", "Email", "Phone", "Booked", "Attendance", "Booking"]}
      rows={bookings.slice(start,start+limit).map(b=>{
        const p = byId.get(String(b.user));
        return { id: String(b._id), cells: [
          <Link key="name" href={base+"/users/"+b.user}>{name(p)}</Link>, p?.email, p?.phone, date(b.createdAt),
          b.checkedInAt ? "Checked in" : "Not checked in", <Link key="view" href={base+"/bookings/"+b._id}>View booking →</Link>,
        ] };
      })} />
    <DeleteRecord kind="event" id={String(event._id)} label={event.title} expected={String(event._id)}/>
  </>;
}
