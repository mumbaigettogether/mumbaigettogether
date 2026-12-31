import { privateMetadata } from "@/lib/metadata";
import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin";
import { Users, UserDetails } from "../users";
import { Events, EventDetails, EventEditor } from "../events";
import { Bookings, BookingDetails } from "../bookings";
import { Queries } from "../queries";
import EmailPage from "../marketing/EmailPage";
import { Reports } from "../reports";
import type { Query } from "../shared";

export async function generateMetadata({ params }: { params: Promise<{ section?: string[] }> }) {
  const [section = "users", id, action] = (await params).section ?? [];
  const titles: Record<string, string> = {
    users: id ? "User details" : "Users",
    events: id === "new" ? "Create event" : action === "edit" ? "Edit event" : id ? "Event details" : "Events",
    bookings: id ? "Booking details" : "Bookings", marketing: "Marketing email", reports: "Reports", queries: "Queries",
  };
  return privateMetadata((titles[section] ?? "Dashboard") + " \u00b7 Admin", "Mumbai Get Together staff dashboard.");
}

function view(parts: string[], query: Query) {
  const [section, id, operation] = parts;
  if (!section) return <Users query={query}/>;
  if (section === "marketing" && parts.length === 1) redirect("/admin/dashboard/marketing/email");
  if (section === "marketing" && parts.length === 2 && id === "email") return <EmailPage/>;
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
  if (typeof query.q === "string") query.q = query.q.trim().slice(0, 80);
  return <>
    {query.saved === "1" && <p role="status" className="rounded-xl bg-emerald-400/10 px-4 py-3 text-emerald-300">Changes saved.</p>}
    {view((await params).section ?? [], query)}
  </>;
}
