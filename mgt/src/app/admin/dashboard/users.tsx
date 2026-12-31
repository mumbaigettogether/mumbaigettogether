import { adminCache } from "@/lib/admin-cache";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChartNoAxesCombined } from "lucide-react";
import User from "@/model/user.model";
import Booking from "@/model/booking.model";
import Event from "@/model/event.model";
import Avatar from "@/components/ui/Avatar";
import { age, base, counts, date, Details, External, Heading, limit, Listing, money, name, pageNum, Query, personSearch, Stats, Status, validId } from "./shared";
import Chart from "./Chart";
import EditForm from "./EditForm";
import DeleteRecord from "./DeleteRecord";


export async function Users({ query }: { query: Query }) {
  const filter = {
    ...personSearch(query),
    ...(["verified","pending"].includes(query.filter ?? "") && { isEmailVerified: query.filter === "verified" }),
    ...(["Male","Female","Other"].includes(query.filter ?? "") && { gender: query.filter }),
  };
  const { members, groups } = await adminCache("users", "list", [query.q ?? "", query.filter ?? "", pageNum(query)], async () => {
    const [members, groups] = await Promise.all([
      User.find(filter).select("firstName lastName email picture gender dob phone isEmailVerified createdAt")
        .sort({ createdAt: -1, _id: -1 }).skip((pageNum(query) - 1) * limit).limit(limit).lean(),
      User.aggregate<{ _id: string; n: number }>([
        { $match: filter },
        { $group: { _id: "$gender", n: { $sum: 1 } } },
      ]),
    ]);
    return { members, groups };
  });
  const stats = await Booking.aggregate<{ _id: string; joined: number }>([
    { $match: { user: { $in: members.map(m => m._id) }, status: "confirmed" } },
    { $group: { _id: "$user", joined: { $sum: 1 } } },
  ]);
  const all = groups.reduce((n,g) => n + g.n,0);
  const male = groups.find(g => g._id === "Male")?.n ?? 0;
  const female = groups.find(g => g._id === "Female")?.n ?? 0;
  return <>
    <Heading title="Users" subtitle="Community directory and event participation.">
      <Link href={base+"/reports"} className="action"><ChartNoAxesCombined size={16}/>View reports</Link>
    </Heading>
    <Stats values={{ "Total users": all, Male: male, Female: female, "Other / unspecified": all-male-female }} />
    <Listing title="User directory" path={base} query={query} total={all} placeholder="Search users" filters={["verified","pending","Male","Female","Other"]}
      columns={["Name", "Age", "Gender", "Phone", "Events", "Joined", "Email status"]}
      rows={members.map(m=>({
        id: String(m._id), cells: [
          <Link key="user" href={base+"/users/"+m._id} className="flex items-center gap-3">
            <Avatar picture={m.picture} size={31} /><span>{name(m)}<span className="block text-xs font-normal text-foreground-muted">{m.email}</span></span>
          </Link>, age(m.dob) ?? "—", m.gender || "—", m.phone || "—", stats.find(s=>m._id.equals(s._id))?.joined ?? 0,
          date(m.createdAt), <Status key="status" value={m.isEmailVerified ? "verified" : "unverified"} />,
        ],
      }))} />
  </>;
}

export async function UserDetails({ id, query }: { id: string; query: Query }) {
  const member = await adminCache("users", "detail", [validId(id)], async () =>
    User.findById(id).select("firstName lastName email picture gender dob phone isEmailVerified createdAt method bio city area occupation instagramUrl interests").lean());
  if (!member) notFound();
  const bookings = await Booking.find({ user: id }).sort({ createdAt: -1 }).lean();
  const joined = bookings.filter(b=>b.status === "confirmed");
  const events = await Event.find({ _id: { $in: bookings.map(b=>b.event) } }).select("title category startsAt").lean();
  const byId = new Map(events.map(e=>[String(e._id),e]));
  const start = (pageNum(query)-1)*limit;
  return <>
    <Heading title={name(member)} subtitle={member.email}><Avatar picture={member.picture} size={62}/></Heading>
    <Stats values={{ "Events joined": joined.length, "Checked in": joined.filter(b=>b.checkedInAt).length, Bookings: bookings.length,
      "Captured payments": money(bookings.filter(b=>b.paymentStatus==="captured").reduce((sum,b)=>sum+b.amountInPaise,0)) }} />
    <Details fields={{ Phone: member.phone, Gender: member.gender, "Date of birth": date(member.dob), Joined: date(member.createdAt),
      "Email status": <Status value={member.isEmailVerified ? "verified" : "unverified"}/>, "Sign-in method": member.method, City: member.city, Area: member.area,
      "Study or work": member.occupation, Instagram: <External url={member.instagramUrl}/>,
      Interests: member.interests?.join(", "), Bio: member.bio }} />
    <details className="panel space-y-5 p-5"><summary className="font-semibold">Edit user details</summary>
      <EditForm action="user" id={id} submit="Update user">
        <div className="grid gap-4 sm:grid-cols-2">
          <label>First name<input name="firstName" required defaultValue={member.firstName} maxLength={20}/></label>
          <label>Last name<input name="lastName" defaultValue={member.lastName} maxLength={20}/></label>
          <label>Phone<input type="tel" name="phone" pattern="[0-9]{10}" defaultValue={member.phone}/></label>
          <label>Date of birth<input type="date" name="dob" defaultValue={member.dob?.toISOString().slice(0,10)}/></label>
          <label>Gender<select name="gender" defaultValue={member.gender ?? ""}><option value="">Unspecified</option><option>Male</option><option>Female</option><option>Other</option></select></label>
          <label>Bio<input name="bio" defaultValue={member.bio} minLength={3} maxLength={256}/></label>
        </div>
      </EditForm>
    </details>
    <div className="grid gap-4 xl:grid-cols-2">
      <Chart title="Events joined by category" values={counts(joined.map(b=>byId.get(String(b.event))?.category))}/>
      <Chart title="Booking outcomes" values={counts(bookings.map(b=>b.status))}/>
    </div>
    <Listing title="Booking history" query={query} total={bookings.length} path={base+"/users/"+id}
      columns={["Event","Starts","Payment","Status","Booking"]}
      rows={bookings.slice(start,start+limit).map(b=>{
        const event = byId.get(String(b.event));
        return { id: String(b._id), cells: [
          event ? <Link key="event" href={base+"/events/"+b.event}>{event.title}</Link> : "Deleted event", date(event?.startsAt),
          b.paymentStatus, <Status key="status" value={b.status}/>, <Link key="link" href={base+"/bookings/"+b._id}>Details →</Link>,
        ] };
      })}/>
    <DeleteRecord kind="user" id={String(member._id)} label={name(member)} expected={member.email}/>
  </>;
}
