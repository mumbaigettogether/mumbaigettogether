import type { IUser } from "@/model/user.model";

export function publicProfile(user: IUser) {
  return {
    firstName: user.firstName, lastName: user.lastName ?? "", email: user.email,
    method: user.method, picture: user.picture ?? "", phone: user.phone ?? "",
    dob: user.dob?.toISOString().slice(0, 10) ?? "", gender: user.gender ?? "",
    city: user.city ?? "", area: user.area ?? "", occupation: user.occupation ?? "",
    instagramUrl: user.instagramUrl ?? "", interests: user.interests ?? [],
    marketingEmails: !!user.marketingEmails,
    bio: user.bio ?? "", isEmailVerified: !!user.isEmailVerified,
  };
}

export type Profile = ReturnType<typeof publicProfile>;

export async function saveProfile(email: string, changes: Partial<Profile>): Promise<Profile> {
  const session = await fetch("/api/profile", { cache: "no-store" });
  if (!session.ok) throw new Error("Please sign in again.");
  const { token, profile } = await session.json();
  if (profile.email !== email.trim().toLowerCase()) throw new Error("Your account changed. Reload this page.");
  const response = await fetch("/api/profile", {
    method: "PATCH",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
