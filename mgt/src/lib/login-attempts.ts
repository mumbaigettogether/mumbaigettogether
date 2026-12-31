import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { getRedis } from "@/config/redis.config";
import { verifyPassword } from "./password";

async function attemptKey(admin: boolean, initialize = false) {
  const jar = await cookies();
  let id = jar.get("mgt-browser")?.value;
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) {
    if (!initialize) return null;
    id = randomUUID();
    jar.set("mgt-browser", id, {
      httpOnly: true, sameSite: "lax", path: "/", maxAge: 31536000,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return "mgt:password:" + (admin ? "admin:" : "member:") + id;
}

export async function loginState(admin: boolean, initialize = false) {
  const key = await attemptKey(admin, initialize);
  if (!key) return { tries: 0, seconds: 0 };
  const redis = getRedis();
  const tries = Number(await redis.hget(key, "tries"));
  return { tries, seconds: tries >= 3 ? Math.max(1, await redis.ttl(key)) : 0 };
}

export async function checkPassword(admin: boolean, password: string, hash?: string) {
  const key = await attemptKey(admin);
  if (!key) return false;
  const redis = getRedis();
  // Serialize password checks for this browser, including concurrent requests from other tabs.
  const lease = key + ":busy";
  const owner = randomUUID();
  if (!await redis.set(lease, owner, "EX", 30, "NX")) return false;
  try {
    if (Number(await redis.hget(key, "tries")) >= 3) return false;
    const ok = !!hash && password.length <= 1024 && await verifyPassword(password, hash);
    const result = await redis.eval(`
      if redis.call('GET', KEYS[2]) ~= ARGV[1] then return 0 end
      if ARGV[2] == 'yes' then redis.call('DEL', KEYS[1]); return 1 end
      local tries = redis.call('HINCRBY', KEYS[1], 'tries', 1)
      if tries == 1 or tries == 3 then redis.call('EXPIRE', KEYS[1], 3600) end
      return 0`, 2, key, lease, owner, ok ? "yes" : "no");
    return result === 1;
  } finally {
    await redis.eval("if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) end", 1, lease, owner);
  }
}
