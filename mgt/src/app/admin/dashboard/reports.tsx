import User from "@/model/user.model";
import Booking from "@/model/booking.model";
import Event from "@/model/event.model";
import { ageGroups, counts, Heading, localInput, money, Query, Stats } from "./shared";
import Chart from "./Chart";
import Export from "./Export";

export async function Reports({ query }: { query: Query }) {
  const days = ["30","90"].includes(query.days ?? "") ? Number(query.days) : 0;
  const period = days ? "Last " + days + " days" : "All time";
  const filter = days ? { createdAt: { $gte: new Date(new Date().getTime()-days*86400000) } } : {};
  const [members, events, bookings] = await Promise.all([
    User.find(filter).select("dob gender method isEmailVerified createdAt").sort({ createdAt: 1 }).lean(),
    Event.find(filter).select("category status").lean(),
    Booking.find(filter).select("user status paymentStatus amountInPaise checkedInAt createdAt").sort({ createdAt: 1 }).lean(),
  ]);
  const confirmed = bookings.filter(b=>b.status === "confirmed");
  const checked = confirmed.filter(b=>b.checkedInAt).length;
  const captured = bookings.filter(b=>b.paymentStatus === "captured").reduce((n,b)=>n+b.amountInPaise,0);
  const visits = counts(confirmed.map(b=>String(b.user)));
  const reports = {
    "New users by month": counts(members.map(m=>localInput(m.createdAt).slice(0,7) || "Unknown")),
    "Bookings by month": counts(bookings.map(b=>localInput(b.createdAt).slice(0,7) || "Unknown")),
    "Age distribution": ageGroups(members),
    Gender: counts(members.map(m=>m.gender)),
    "Sign-up method": counts(members.map(m=>m.method)),
    "Email verification": counts(members.map(m=>m.isEmailVerified ? "Verified" : "Unverified")),
    "Events by category": counts(events.map(e=>e.category)),
    "Event status": counts(events.map(e=>e.status)),
    "Booking outcomes": counts(bookings.map(b=>b.status)),
    "Payment status": counts(bookings.map(b=>b.paymentStatus)),
    "Confirmed bookings per participant": counts(Object.values(visits).map(n=>n >= 5 ? "5+" : String(n))),
    "Attendance · confirmed bookings": { "Checked in": checked, "Not checked in": confirmed.length - checked },
  };
  const totals = { Users: members.length, Events: events.length, Bookings: bookings.length, "Captured INR": captured / 100 };
  return <>
    <Heading title="Reports" subtitle={period + " · Based on the creation date of each user, event and booking."}>
      <Export period={period} reports={{ Totals: totals, ...reports }}/>
    </Heading>
    <Stats values={{ Users: members.length, Events: events.length, Bookings: bookings.length, Captured: money(captured) }}/>
    <div className="grid gap-4 xl:grid-cols-2">
      {Object.entries(reports).map(([title, values]) => <Chart key={title} title={title} values={values} />)}
    </div>
  </>;
}
