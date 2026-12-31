import { isObjectIdOrHexString } from "mongoose";
import { connectDB } from "@/config/mongodb.config";
import { when } from "@/lib/event-display";
import { shareCard } from "@/lib/share-card";
import Event from "@/model/event.model";

export function generateStaticParams() {
  return [{ image: "mgt.jpg" }];
}

async function defaultCard() {
  "use cache";
  return shareCard();
}

export async function GET(_request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const headers = {
    "Content-Type": "image/jpeg",
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
  };
  if (image === "mgt.jpg") return new Response(await defaultCard(), { headers });

  const id = image.slice(0, -4);
  if (!image.endsWith(".jpg") || !isObjectIdOrHexString(id)) return new Response(null, { status: 404 });
  await connectDB();
  const event = await Event.findOne({ _id: id, status: { $in: ["published", "completed"] } })
    .select("title startsAt").lean();
  if (!event) return new Response(null, { status: 404 });
  const card = await shareCard({ title: event.title, date: when(event.startsAt) + " IST" });
  return new Response(card, { headers });
}
