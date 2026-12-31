import { sendMail } from "@/service/email.service";
import { marketingEmail } from "@/templates/marketing";
import { batchSize, memberName, type Delivery, type Draft, type Recipient } from "@/lib/marketing";
import type { IUser } from "@/model/user.model";
import validator from "validator";

export function validAddress(email: string) {
  return validator.isEmail(email) && !/[,;<>\r\n]/.test(email);
}

async function deliver(to: string, subject: string, body: string, name: string, promotional: boolean) {
  if (!validAddress(to)) throw new Error("Invalid email address");
  const response = await sendMail({ to, ...marketingEmail(subject, body, name, promotional) });
  if (!response.messageId || !response.accepted.length || response.rejected.length) throw new Error("SMTP rejected recipient");
}

export async function sendBulkMail(draft: Draft, recipients: Recipient[]): Promise<Delivery[]> {
  if (recipients.length > batchSize) throw new Error("Split recipients into batches of 100.");
  const outcomes = await Promise.allSettled(recipients.map(person =>
    deliver(person.email, draft.subject, draft.message, person.name, draft.purpose === "promotion")));
  return outcomes.map((outcome, index) => ({
    id: recipients[index].id,
    status: outcome.status === "fulfilled" ? "sent" : "failed",
  }));
}

export async function sendPromotion(member: IUser, eventTitle?: string) {
  if (!member.isEmailVerified || !member.marketingEmails) return;
  const subject = eventTitle ? "More plans for your calendar" : "Welcome to Mumbai Get Together, @name!";
  const message = eventTitle
    ? "Hi @name,\n\nYou’re booked for " + eventTitle + ". Want to try something different next time? Browse our upcoming game nights, outdoor adventures and social meetups. Bring a friend or join solo."
    : "Hi @name,\n\nYour profile is ready. Join a game night, head out on a weekend trek or meet new people over chai. Take a look at the calendar and pick your first get-together.";
  await deliver(member.email, subject, message, memberName(member), true);
}
