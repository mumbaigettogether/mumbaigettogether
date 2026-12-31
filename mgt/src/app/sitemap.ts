import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { connectDB } from "@/config/mongodb.config";
import { siteUrl } from "@/lib/metadata";
import { policies } from "@/lib/policies";
import Event from "@/model/event.model";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  await connectDB();

  const events = await Event.find({
    status: { $in: ["published", "completed"] },
  }).select("_id updatedAt").lean();

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/events`, changeFrequency: "daily", priority: 0.9 },
    ...policies.map(({ slug }) => ({
      url: `${siteUrl}/legal/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  const eventPages: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${siteUrl}/events/${String(event._id)}`,
    lastModified: event.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...eventPages];
}
