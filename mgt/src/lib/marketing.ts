export const batchSize = 100;
export type Draft = {
  subject: string;
  message: string;
  eventId: string;
  purpose: "update" | "promotion";
};
export type Recipient = { id: string; name: string; email: string };
export type Preview = { id: string; recipients: Recipient[] };
export type Delivery = { id: string; status: "sent" | "failed" | "skipped" };

export function memberName(member: { firstName?: string; lastName?: string }) {
  return [member.firstName, member.lastName].filter(Boolean).join(" ").replace(/\s+/g, " ").trim() || "Member";
}

export function personalize(text: string, name: string) {
  // Keep addresses such as team@name.example intact and treat replacement text literally.
  return text.replace(/(^|[^\w@])@name\b/gi, (_, prefix) => prefix + name);
}
