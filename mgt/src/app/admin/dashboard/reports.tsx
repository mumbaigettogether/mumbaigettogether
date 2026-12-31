import Link from "next/link";
import User from "@/model/user.model";
import Booking from "@/model/booking.model";
import Event from "@/model/event.model";
import { age, ageGroups, base, counts, date, Heading, limit, Listing, localInput, money, name, pageNum, Query, Stats } from "./shared";
import Chart from "./Chart";
import Export from "./Export";
import ReportControls from "./ReportControls";
import LocationMap from "./LocationMap";
import { locationsReport, type Person } from "./demographics";

const radial = new Set(["Gender", "Study or work", "Attendance", "Booking outcomes", "Payment status", "Instagram profile", "Email verification", "Sign-up method"]);
const path = base + "/reports";

export async function Reports({ query }: { query: Query }) {
  const days = ["30","90"].includes(query.days ?? "") ? Number(query.days) : 0;
  const period = days ? "Last " + days + " days" : "All time";
  const since = days ? new Date(new Date().getTime() - days * 86400000) : null;
  const filter = since ? { createdAt: { $gte: since } } : {};
  const events = await Event.find().select("title startsAt createdAt category status").sort({ startsAt: -1 }).lean();
  const event = events.find(e => String(e._id) === query.eventId?.toLowerCase());
  const eventId = event ? String(event._id) : "";
  const checkedOnly = !!event && query.audience === "checked-in";
  const scope = { eventId, days: days ? String(days) : "", audience: checkedOnly ? "checked-in" : "" };
  const controls = <ReportControls initial={scope} events={events.map(e => ({
    id: String(e._id), label: e.title + " · " + date(e.startsAt),
  }))}/>;
  if (query.eventId && !event) return <>
    <Heading title="Reports" subtitle="Event not found. Choose another event to see its report."/>
    {controls}<Link className="action" href={path}>View all reports</Link>
  </>;

  const bookings = await Booking.find({ ...filter, ...(event && { event: event._id }) })
    .select("user status paymentStatus amountInPaise checkedInAt createdAt").sort({ createdAt: 1 }).lean();
  const confirmed = bookings.filter(b => b.status === "confirmed");
  const checked = confirmed.filter(b => b.checkedInAt);
  const captured = bookings.filter(b => b.paymentStatus === "captured").reduce((n,b) => n + b.amountInPaise, 0);
  const selected = checkedOnly ? checked : confirmed;
  const participantIds = Array.from(new Set(selected.map(b => String(b.user))));
  const members = await User.find(event ? { _id: { $in: participantIds } } : filter)
    .select("dob gender city area occupation interests instagramUrl method isEmailVerified createdAt" + (event ? " firstName lastName" : ""))
    .sort({ createdAt: 1 }).lean();
  const checkedIds = new Set(checked.map(b => String(b.user)));
  const directory = new Map(members.map(m => [String(m._id), m]));
  // A deleted profile still represents a participant in historical bookings.
  const people: Person[] = event ? participantIds.map(id => directory.get(id) ?? {}) : members;
  const locations = locationsReport(people);
  const visits = counts(confirmed.map(b => String(b.user)));
  const periodEvents = since ? events.filter(e => e.createdAt >= since) : events;
  const gender = counts(people.map(m => m.gender));
  const attendance = { "Checked in": checked.length, "Not checked in": confirmed.length - checked.length };
  const reports: Record<string, Record<string, number>> = {
    Gender: gender,
    "Age distribution": ageGroups(people),
    "Study or work": counts(people.map(m => m.occupation)),
    Attendance: attendance,
    Cities: counts(people.map(m => m.city)),
    "Interests · multiple choices": counts(people.flatMap(m => m.interests?.length ? m.interests : ["Unknown"])),
    "Instagram profile": counts(people.map(m => m.instagramUrl ? "Provided" : "Unknown")),
    "Sign-up method": counts(people.map(m => m.method)),
    "Email verification": counts(people.map(m => m.isEmailVerified === undefined ? "Unknown" : m.isEmailVerified ? "Verified" : "Unverified")),
    "Booking outcomes": counts(bookings.map(b => b.status)),
    "Payment status": counts(bookings.map(b => b.paymentStatus)),
    "Bookings by month": counts(bookings.map(b => localInput(b.createdAt).slice(0,7) || "Unknown")),
  };
  if (!event) {
    reports["New users by month"] = counts(members.map(m => localInput(m.createdAt).slice(0,7) || "Unknown"));
    reports["Events by category"] = counts(periodEvents.map(e => e.category));
    reports["Event status"] = counts(periodEvents.map(e => e.status));
    reports["Confirmed bookings per participant"] = counts(Object.values(visits).map(n => n >= 5 ? "5+" : String(n)));
  }
  const audience = checkedOnly ? "Checked in" : "Confirmed participants";
  const label = event ? event.title + " · " + eventId + " · " + period + " · " + audience : period;
  const totals = {
    Users: people.length, Events: event ? 1 : periodEvents.length, Bookings: bookings.length,
    Confirmed: confirmed.length, "Checked in": checked.length, "Captured INR": captured / 100,
    "Missing location": locations.missing, "Unlisted areas": locations.unmapped,
  };
  const start = (pageNum(query)-1)*limit;
  return <>
    <Heading title="Reports" subtitle="Explore registrations, attendance and collections.">
      <Export period={label} reports={{ Totals: totals, ...reports, "Areas by city": locations.areas }}/>
    </Heading>
    {controls}
    <div className="space-y-1">
      <h2>{event ? <Link className="hover:text-primary" href={base + "/events/" + eventId}>{event.title} ↗</Link> : "Community overview"}</h2>
      <p className="text-sm text-foreground-muted">{event ? date(event.startsAt,true) + " IST · " + eventId + " · " : ""}{period}</p>
      <p className="text-xs leading-5 text-foreground-muted">{event
        ? "People and demographics show " + audience.toLowerCase() + ". Attendance and collections cover all bookings created in this period."
        : "The period applies to the creation date of each user, event and booking."} Collections include captured payments in INR. Missing answers appear as Unknown.</p>
    </div>
    <Stats values={event
      ? { "Confirmed participants": confirmed.length, "Checked in": checked.length, "Not checked in": confirmed.length - checked.length, "Total collection": money(captured) }
      : { Users: people.length, Events: periodEvents.length, Bookings: bookings.length, "Total collection": money(captured) }}/>
    {event && <Stats values={{ "People shown": people.length, Male: gender.Male ?? 0, Female: gender.Female ?? 0,
      "Other / unknown": (gender.Other ?? 0) + (gender.Unknown ?? 0) }}/>}
    <div className="grid gap-4 xl:grid-cols-2">
      {Object.entries(reports).slice(0,4).map(([title, values]) => <Chart key={title} title={title} values={values} radial={radial.has(title)}/>)}
    </div>
    <LocationMap key={label} groups={locations.groups} missing={locations.missing} unmapped={locations.unmapped}/>
    <details className="panel p-5">
      <summary className="cursor-pointer font-semibold">All neighbourhoods and unlisted areas</summary>
      <div className="mt-4 grid max-h-72 gap-x-6 overflow-auto md:grid-cols-2">
        {Object.entries(locations.areas).sort((a,b) => b[1]-a[1]).map(([area,n]) =>
          <div key={area} className="flex justify-between gap-4 border-t border-border-subtle py-2"><span className="break-all">{area}</span><strong>{n}</strong></div>)}
        {!people.length && <span>No people in this selection.</span>}
      </div>
    </details>
    {event && <Listing title={audience} path={path} query={{ ...scope, page: query.page }} total={participantIds.length}
      columns={["Member", "Gender", "Age", "City", "Area", "Study or work", "Attendance"]}
      rows={participantIds.slice(start,start+limit).map(id => {
        const member = directory.get(id);
        return { id, cells: [
          member ? <Link key="member" href={base + "/users/" + id}>{name(member)}</Link> : "Unavailable",
          member?.gender || "Unknown", age(member?.dob) ?? "Unknown", member?.city || "Unknown", member?.area || "Unknown",
          member?.occupation || "Unknown", checkedIds.has(id) ? "Checked in" : "Not checked in",
        ] };
      })}/>}
    <div className="grid gap-4 xl:grid-cols-2">
      {Object.entries(reports).slice(4).map(([title, values]) => <Chart key={title} title={title} values={values} radial={radial.has(title)}/>)}
    </div>
  </>;
}
