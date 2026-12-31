import { sendPromotion } from "@/service/marketing.service";
import { after } from "next/server";
import { currentMember, issueToken, withBearer } from "@/lib/profile-auth";
import { publicProfile } from "@/lib/profile";
import { updateUserByEmail } from "@/controller/user.controller";
import { areasFor, cityName } from "@/constant/location.constant";
import { instagramProfile, interests, occupations } from "@/constant/interests.constant";
import type { IUser } from "@/model/user.model";

export async function GET() {
  const user = await currentMember();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  return Response.json({
    profile: publicProfile(user), token: await issueToken(String(user._id)),
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export const PATCH = withBearer(async (request, user) => {
  const input = await request.json().catch(() => null);
  const invalid = (error = "Check your profile details and try again.") => Response.json({ error }, { status: 400 });
  const allowed = ["marketingEmails", "firstName", "lastName", "dob", "gender", "city", "area", "instagramUrl", "occupation", "interests", user.phone ? "bio" : "phone"];
  if (!input || typeof input !== "object" || Array.isArray(input) || !Object.keys(input).length ||
      Object.entries(input).some(([key, value]) => !allowed.includes(key) ||
        (key === "marketingEmails" ? typeof value !== "boolean" : key === "interests" ? !Array.isArray(value) : typeof value !== "string"))) return invalid();

  const changes: Partial<IUser> = {};
  if ("marketingEmails" in input) changes.marketingEmails = input.marketingEmails;
  if (!user.phone) {
    if (!/^\d{10}$/.test(input.phone ?? "") || !input.dob || !input.gender || !input.city || !input.area) return invalid();
    changes.phone = input.phone;
  }
  if ("firstName" in input && !input.firstName.trim()) return invalid();
  for (const key of ["firstName", "lastName", "bio"] as const) {
    if (key in input) changes[key] = input[key].trim();
  }
  if ("dob" in input) {
    const { dob } = input;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || !Number.isFinite(Date.parse(dob)) ||
        new Date(dob).toISOString().slice(0, 10) !== dob || Date.parse(dob) > Date.now()) return invalid();
    changes.dob = new Date(dob);
  }
  if ("gender" in input) {
    if (!["Male", "Female", "Other"].includes(input.gender)) return invalid();
    changes.gender = input.gender;
  }
  if ("city" in input || "area" in input) {
    const city = input.city?.trim().replace(/\s+/g, " ") ?? "";
    const area = input.area?.trim().replace(/\s+/g, " ") ?? "";
    if (city || area || !user.phone || user.city) {
      const validPlace = (value: string) => value.length <= 60 && /\p{L}/u.test(value) && /^[\p{L}\p{M}\p{N} .,'’()&\/-]+$/u.test(value);
      if (!validPlace(city) || !validPlace(area)) return invalid("Enter a city and neighbourhood.");
      changes.city = cityName(city) ?? city;
      changes.area = areasFor(city).find(a => a.toLowerCase() === area.toLowerCase()) ?? area;
    }
  }
  if ("occupation" in input) {
    if (input.occupation && !occupations.includes(input.occupation)) return invalid();
    changes.occupation = input.occupation;
  }
  if ("instagramUrl" in input) {
    const url = input.instagramUrl.trim().split(/[?#]/)[0];
    if (input.instagramUrl && (!instagramProfile.test(url) || !/[a-z0-9_]/i.test(url.split("/")[3]))) {
      return invalid("Enter an Instagram profile link such as https://www.instagram.com/username/");
    }
    changes.instagramUrl = url;
  }
  if ("interests" in input) {
    const tags: unknown[] = input.interests;
    if (tags.length > interests.length || !tags.every((tag): tag is string => typeof tag === "string" && interests.includes(tag))) return invalid();
    changes.interests = [...new Set(tags)];
  }
  if (!Object.keys(changes).length) return invalid();

  try {
    const updated = await updateUserByEmail(user.email, changes, String(user._id));
    if (!updated) return Response.json({ error: "Reload your profile." }, { status: 409 });
    // Only the first successful onboarding write can set a previously empty phone.
    if (!user.phone && updated.marketingEmails && updated.isEmailVerified) {
      after(async () => {
        try { await sendPromotion(updated); }
        catch { console.error("Welcome promotion could not be sent"); }
      });
    }
    return Response.json(publicProfile(updated));
  } catch (error) {
    if (error instanceof Error && error.name === "ValidationError") return invalid();
    return Response.json({ error: "Could not save your profile." }, { status: 503 });
  }
});
