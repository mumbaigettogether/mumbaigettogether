import { cookies } from "next/headers";
import { getRedis } from "@/config/redis.config";
import { policyVersion } from "./policies";

// Google returns in another request. Keep the signup decision single-use and browser-specific.
async function browserKey() {
  const id = (await cookies()).get("mgt-browser")?.value;
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return null;
  return "mgt:google-consent:" + id;
}

export async function prepareConsent(version: string) {
  const key = await browserKey();
  if (!key) throw new Error("Enable cookies to continue.");
  if (!version) {
    await getRedis().del(key);
    return;
  }
  if (version !== policyVersion) throw new Error("Review the latest policies before continuing.");
  await getRedis().set(key, version, "EX", 600);
}

export async function takeConsent() {
  const key = await browserKey();
  return !!key && await getRedis().getdel(key) === policyVersion;
}
