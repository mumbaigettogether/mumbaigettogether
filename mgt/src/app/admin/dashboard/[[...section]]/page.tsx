import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin";
import { Users, UserDetails } from "../users";
import { Events, EventDetails, EventEditor } from "../events";
import { Bookings, BookingDetails } from "../bookings";
import { Queries } from "../queries";
import { Reports } from "../reports";
import type { Query } from "../shared";

function view(parts: string[], query: Query) {
  const [section, id, operation] = parts;
  if (!section) return <Users query={query}/>;
  if (parts.length === 1) {
    if (section === "events") return <Events query={query}/>;
    if (section === "bookings") return <Bookings query={query}/>;
    if (section === "queries") return <Queries query={query}/>;
    if (section === "reports") return <Reports query={query}/>;
  }
  if (parts.length === 2) {
    if (section === "users") return <UserDetails id={id} query={query}/>;
    if (section === "events") return id === "new" ? <EventEditor/> : <EventDetails id={id} query={query}/>;
    if (section === "bookings") return <BookingDetails id={id}/>;
  }
  if (parts.length === 3 && section === "events" && operation === "edit") return <EventEditor id={id}/>;
  notFound();
}

export default async function Dashboard({ params, searchParams }: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!await currentAdmin()) redirect("/admin");
  const query = Object.fromEntries(Object.entries(await searchParams).filter(([,value])=>typeof value === "string"));
  return <>
    {query.saved === "1" && <p role="status" className="rounded-xl bg-emerald-400/10 px-4 py-3 text-emerald-300">Changes saved.</p>}
    {view((await params).section ?? [], query)}
  </>;
}
