import Event from "@/model/event.model";
import { date, Heading } from "../shared";
import Composer from "./Composer";

export default async function EmailPage() {
  const events = await Event.find().select("title startsAt").sort({ startsAt: -1 }).lean();
  return <>
    <Heading title="Email" subtitle="Write an update or promotion, review the recipients and send individual emails."/>
    <Composer events={events.map(e => ({ id: String(e._id), label: e.title + " · " + date(e.startsAt) }))}/>
  </>;
}
