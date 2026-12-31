import { currentMember, issueToken, withBearer } from "@/lib/profile-auth";
import { publicProfile } from "@/lib/profile";
import { updateUserByEmail } from "@/controller/user.controller";

export async function GET() {
  const user = await currentMember();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  return Response.json({
    profile: publicProfile(user), token: await issueToken(String(user._id)),
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export const PATCH = withBearer(async (request, user) => {
  const input = await request.json().catch(() => null);
  const invalid = () => Response.json({ error: "Check your profile details and try again." }, { status: 400 });
  const allowed = user.phone ? ["firstName", "lastName", "dob", "gender", "bio"] : ["phone", "dob", "gender", "firstName", "lastName"];
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.entries(input).some(([key, value]) => !allowed.includes(key) || typeof value !== "string")) return invalid();
  const { firstName, lastName, phone, dob, gender, bio } = input;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || !Number.isFinite(Date.parse(dob)) ||
      new Date(dob).toISOString().slice(0, 10) !== dob || Date.parse(dob) > Date.now() ||
      !["Male", "Female", "Other"].includes(gender)) return invalid();
  if (user.phone ? !firstName?.trim() : !/^\d{10}$/.test(phone)) return invalid();
  try {
    const updated = await updateUserByEmail(user.email, {
      dob: new Date(dob), gender, ...(user.phone ? { firstName, lastName, bio } : { phone, firstName: firstName ?? user.firstName, lastName: lastName ?? user.lastName }),
    }, String(user._id));
    if (!updated) return Response.json({ error: "Reload your profile." }, { status: 409 });
    return Response.json(publicProfile(updated));
  } catch (error) {
    if (error instanceof Error && error.name === "ValidationError") return invalid();
    return Response.json({ error: "Could not save your profile." }, { status: 503 });
  }
});
