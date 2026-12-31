import QueryModel from "@/model/querymodel";
import { base, date, Heading, limit, Listing, pageNum, type Query, search } from "./shared";

export async function Queries({ query }: { query: Query }) {
  const filter = query.q ? { $or: ["name", "email", "contact", "message"].map(field => ({ [field]: search(query) })) } : {};
  const [items, total] = await Promise.all([
    QueryModel.find(filter).sort({ createdAt: -1, _id: -1 }).skip((pageNum(query) - 1) * limit).limit(limit).lean(),
    QueryModel.countDocuments(filter),
  ]);
  return <>
    <Heading title="Queries" subtitle="Messages submitted through Contact us."/>
    <Listing title="Inbox" path={base + "/queries"} query={query} total={total} placeholder="Search messages"
      columns={["Received · IST", "Name", "Email", "Contact", "Message"]}
      rows={items.map(item => ({
        id: String(item._id), cells: [
          date(item.createdAt, true), item.name,
          <a key="email" href={"mailto:" + item.email}>{item.email}</a>,
          <a key="phone" href={"tel:" + item.contact}>{item.contact}</a>,
          <p key="message" className="min-w-60 max-w-md break-words whitespace-pre-wrap">{item.message}</p>,
        ],
      }))}/>
  </>;
}
