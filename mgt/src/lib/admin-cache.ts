import { createHash } from "node:crypto";
import { mongo } from "mongoose";
import { getRedis } from "@/config/redis.config";

type Collection = "users" | "events";
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const prefix = "mgt:dashboard:v2:" + digest(process.env.MONGODB_URI ?? "").slice(0, 16);

// A write advances the namespace for every filter and page, including in-flight reads.
export async function invalidateAdminCache(collection: Collection) {
  try {
    await getRedis().incr(prefix + ":" + collection + ":revision");
  } catch {
    console.warn("Could not invalidate dashboard cache", collection);
  }
}

export async function adminCache<T>(
  collection: Collection,
  view: "list" | "detail",
  params: readonly (string | number)[],
  load: () => Promise<T>,
): Promise<T> {
  let key: string;
  try {
    const redis = getRedis();
    const scope = prefix + ":" + collection;
    const revision = await redis.get(scope + ":revision") ?? "0";
    key = [scope, revision, view, digest(JSON.stringify(params))].join(":");
    const hit = await redis.getBuffer(key);
    // BSON preserves Dates and ObjectIds used by the editor, age and booking calculations.
    if (hit) return mongo.BSON.deserialize(hit).data as T;
  } catch {
    return load();
  }

  const data = await load();
  if (data == null) return data;
  try {
    const bytes = Buffer.from(mongo.BSON.serialize({ data }));
    if (bytes.length <= 512 * 1024) {
      await getRedis().set(key, bytes, "EX", view === "list" ? 60 : 300);
    }
  } catch {
    // Cache failures must not prevent the dashboard from reading MongoDB.
  }
  return data;
}
