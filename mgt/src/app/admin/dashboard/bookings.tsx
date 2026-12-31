import Booking, { type IBooking } from "@/model/booking.model";
import User from "@/model/user.model";
import Event from "@/model/event.model";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditForm from "./EditForm";
import { base, date, Details, Heading, limit, Listing, money, name, pageNum, Query, search, Stats, Status, validId } from "./shared";

const path = base + "/bookings";
const statuses = ["pending","confirmed","cancelled","failed","refunded"];

export async function Bookings({ query }: { query: Query }) {
  const filter = {
    ...(statuses.includes(query.filter ?? "") && { status: query.filter as IBooking["status"] }),
    ...(query.q && { $or: [{ razorpayOrderId: search(query) }, { razorpayPaymentId: search(query) }] }),
  };
  const [bookings, total, groups] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1, _id: -1 }).skip((pageNum(query)-1)*limit).limit(limit).lean(),
    Booking.countDocuments(filter),
    Booking.aggregate<{ _id: string; total: number; amount: number }>([
      { $match: filter },
      { $group: { _id: "$status", total: { $sum: 1 }, amount: { $sum: { $cond: [{ $eq: ["$paymentStatus","captured"] }, "$amountInPaise", 0] } } } },
    ]),
  ]);
  const [members, events] = await Promise.all([
    User.find({ _id: { $in: bookings.map(b=>b.user) } }).select("firstName lastName").lean(),
    Event.find({ _id: { $in: bookings.map(b=>b.event) } }).select("title").lean(),
  ]);
  const people = new Map(members.map(member => [String(member._id), name(member)]));
  const titles = new Map(events.map(event => [String(event._id), event.title]));
  return <>
    <Heading title="Bookings" subtitle="Reservations, Razorpay references and check-ins."/>
    <Stats values={{ "Bookings": groups.reduce((n,g)=>n+g.total,0), Confirmed: groups.find(g=>g._id==="confirmed")?.total ?? 0,
      Pending: groups.find(g=>g._id==="pending")?.total ?? 0, Captured: money(groups.reduce((n,g)=>n+g.amount,0)) }}/>
    <Listing title="Reservations" path={path} query={query} total={total} filters={statuses} placeholder="Order or payment ID"
      columns={["Booking","Participant","Event","Date","Amount","Payment","Status"]}
      rows={bookings.map(b=>({
        id: String(b._id), cells: [
          <Link key="id" href={path+"/"+b._id}>#{String(b._id).slice(-8).toUpperCase()}</Link>,
          people.has(String(b.user)) ? <Link key="user" href={base+"/users/"+b.user}>{people.get(String(b.user))}</Link> : "Deleted user",
          titles.has(String(b.event)) ? <Link key="event" href={base+"/events/"+b.event}>{titles.get(String(b.event))}</Link> : "Deleted event",
          date(b.createdAt), money(b.amountInPaise), b.paymentStatus, <Status key="status" value={b.status}/>,
        ],
      }))}/>
  </>;
}

export async function BookingDetails({ id }: { id: string }) {
  const booking = await Booking.findById(validId(id)).lean();
  if (!booking) notFound();
  const [member, event] = await Promise.all([
    User.findById(booking.user).select("firstName lastName email phone").lean(),
    Event.findById(booking.event).select("title startsAt").lean(),
  ]);
  return <>
    <Heading title={"Booking #" + id.slice(-8).toUpperCase()} subtitle={"Booked " + date(booking.createdAt,true)}><Status value={booking.status}/></Heading>
    <Details fields={{
      Participant: member ? <Link className="underline" href={base+"/users/"+booking.user}>{name(member)}</Link> : "Deleted user · " + booking.user, Email: member?.email, Phone: member?.phone,
      Event: event ? <Link className="underline" href={base+"/events/"+booking.event}>{event.title}</Link> : "Deleted event · " + booking.event, Starts: date(event?.startsAt,true),
      "Check-in": date(booking.checkedInAt,true), Amount: money(booking.amountInPaise), Payment: booking.paymentStatus, "Paid at": date(booking.paidAt,true),
      "Razorpay order": booking.razorpayOrderId, "Payment ID": booking.razorpayPaymentId, "Refund ID": booking.razorpayRefundId, "Booking ID": id,
    }}/>
    <div className="flex flex-wrap gap-3">
      {booking.status === "confirmed" && <EditForm action="booking" id={id} submit={booking.checkedInAt ? "Undo check-in" : "Check in"}>
        <input type="hidden" name="operation" value={booking.checkedInAt ? "undo" : "check-in"} />
      </EditForm>}
      {!booking.checkedInAt && ["pending","confirmed"].includes(booking.status) && ["free","failed","pending"].includes(booking.paymentStatus) &&
        <EditForm action="booking" id={id} submit="Cancel booking"><input type="hidden" name="operation" value="cancel"/></EditForm>}
    </div>
  </>;
}
