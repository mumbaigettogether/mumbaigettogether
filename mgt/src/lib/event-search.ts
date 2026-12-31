export type EventParams = Record<string, string | string[] | undefined>;
export const pageSize = 9;

export function eventSearch(params: EventParams, now: Date) {
  const read = (name: string) => typeof params[name] === "string" ? params[name].trim() : "";
  const q = read("q").slice(0, 80);
  const category = read("category");
  const free = read("free") === "1";
  const online = read("online") === "1";
  const weekend = read("weekend") === "1";
  const sort = ["low", "high"].includes(read("sort")) ? read("sort") : "";
  const offset = 330 * 60_000;
  const local = new Date(now.getTime() + offset);
  const day = local.getUTCDay();
  // Saturday through Monday midnight in Mumbai, including the remainder of Sunday.
  const saturday = local.setUTCHours(0,0,0,0) - offset + (day === 0 ? -1 : 6 - day) * 86400000;
  const base = { status: "published" as const, startsAt: { $gte: now } };
  const match = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const filter = {
    ...base,
    ...(weekend && { startsAt: { $gte: new Date(Math.max(now.getTime(),saturday)), $lt: new Date(saturday + 2*86400000) } }),
    ...(q && { $or: [{ title: match }, { category: match }, { "venue.name": match }, { "venue.address": match }] }),
    ...(category && { category }),
    ...(free && { priceInPaise: 0 }),
    ...(online && { mode: { $in: ["online", "hybrid"] as ("online" | "hybrid")[] } }),
  };
  const order: Record<string, 1 | -1> = sort
    ? { priceInPaise: sort === "low" ? 1 : -1, startsAt: 1, _id: 1 }
    : { startsAt: 1, _id: 1 };
  const fields = { q, category, sort, free: free ? "1" : "", online: online ? "1" : "", weekend: weekend ? "1" : "" };
  function href(changes: Record<string,string>) {
    const url = new URLSearchParams();
    for (const [key,value] of Object.entries({ ...fields, ...changes })) {
      if (value) url.set(key,value);
    }
    return "/events" + (url.size ? "?" + url : "");
  }
  return { base, filter, order, href, fields, page: read("page"), filtered: !!(q || category || free || online || weekend) };
}
