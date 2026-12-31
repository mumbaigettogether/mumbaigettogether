import { policyVersion } from "@/lib/policies";
import { getAdminByEmail } from "./admin.controller";
import { createHmac } from "node:crypto";
import { getRedis } from "@/config/redis.config";
import { generateAlphaNumericOTP } from "@/util/generateAlphaNumericOTP.util";
import { sendMail } from "@/service/email.service";
import { otpEmail } from "@/templates/otp";
import { createUser, getUserByEmail } from "./user.controller";

function digest(value: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("Missing AUTH_SECRET");
  return createHmac("sha256", secret).update(value).digest("hex");
}

function otpKey(email: string, signup: boolean, admin: boolean) {
  return "mgt:otp:" + digest(email) + (admin ? ":admin" : signup ? ":signup" : ":login");
}

export async function sendUserOtpVerificationEmail(email: string, names?: { firstName: string; lastName: string; policyVersion: string }, admin = false) {
  if (names && names.policyVersion !== policyVersion) throw new Error("Policy agreement required");
  const redis = getRedis();
  const key = otpKey(email, !!names, admin);
  const cooldown = "mgt:cooldown:" + digest(email + ":" + admin);
  const reserved = await redis.set(cooldown, "1", "EX", 60, "NX");
  if (!reserved) return 429;

  const count = await redis.eval(`
    local n = redis.call('INCR', KEYS[1])
    if n == 1 then redis.call('EXPIRE', KEYS[1], 3600) end
    return n`, 1, "mgt:mail:hourly");
  if (Number(count) > 300) return 429;

  try {
    if (admin && !await getAdminByEmail(email)) return 200;
    if (names && !admin) {
      const member = await getUserByEmail(email);
      if (member && (member.isEmailVerified || member.method !== "WebApp")) {
        await redis.del(cooldown);
        return 409;
      }
      if (!member) await createUser({ email, ...names, policiesAcceptedAt: new Date(), method: "WebApp", isEmailVerified: false });
    }
    const code = generateAlphaNumericOTP();
    const hash = digest(key + ":" + code);
    const result = await redis.multi().hset(key, { hash, tries: 5 }).expire(key, 300).exec();
    if (!result || result.some(([error]) => error)) throw new Error("OTP storage failed");
    try {
      const sent = await sendMail({ to: email, ...otpEmail(code, !!names, admin) });
      if (!sent.messageId || !sent.accepted.length) throw new Error("Email rejected");
    } catch (error) {
      await redis.del(key);
      throw error;
    }
    return 200;
  } catch (error) {
    await redis.del(cooldown);
    throw error;
  }
}

export async function validateUserOtpVerificationEmail(email: string, code: string, signup: boolean, admin = false) {
  if (!/^[A-Z0-9]{4}$/.test(code)) return false;
  const key = otpKey(email, signup, admin);
  // Compare and consume in one operation so simultaneous requests cannot reuse a code.
  const matched = await getRedis().eval(`
    local hash = redis.call('HGET', KEYS[1], 'hash')
    if not hash then return 0 end
    if hash == ARGV[1] then
      redis.call('DEL', KEYS[1])
      return 1
    end
    if redis.call('HINCRBY', KEYS[1], 'tries', -1) <= 0 then redis.call('DEL', KEYS[1]) end
    return 0`, 1, key, digest(key + ":" + code));
  return matched === 1;
}
