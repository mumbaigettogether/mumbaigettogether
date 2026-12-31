"use server";

import { randomUUID } from "node:crypto";
import { isObjectIdOrHexString } from "mongoose";
import { getRedis } from "@/config/redis.config";
import { currentAdmin } from "@/lib/admin";
import { batchSize, memberName, type Delivery, type Draft, type Preview, type Recipient } from "@/lib/marketing";
import Booking from "@/model/booking.model";
import Event from "@/model/event.model";
import User from "@/model/user.model";
import { sendBulkMail, validAddress } from "@/service/marketing.service";

const lifetime = 60 * 60;

async function campaignKey(id: string) {
  const admin = await currentAdmin();
  if (!admin || typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id)) throw new Error("Access denied");
  return "mgt:campaign:" + admin._id + ":" + id;
}

async function audience(draft: Draft, ids?: string[]) {
  const recipients: Recipient[] = [];
  const seen = new Set<string>();
  let eligible = ids;
  if (draft.eventId) {
    if (!await Event.exists({ _id: draft.eventId })) return recipients;
    const confirmed = await Booking.distinct("user", {
      event: draft.eventId, status: "confirmed", ...(ids && { user: { $in: ids } }),
    });
    eligible = confirmed.map(String);
  }
  if (!eligible || eligible.length) {
    const users = await User.find({
      isEmailVerified: true,
      ...(draft.purpose === "promotion" && { marketingEmails: true }),
      ...(eligible && { _id: { $in: eligible } }),
    }).select("firstName lastName email").sort({ firstName: 1, lastName: 1, _id: 1 }).lean();
    for (const user of users) {
      const email = user.email.trim().toLowerCase();
      if (!validAddress(email) || seen.has(email)) continue;
      seen.add(email);
      recipients.push({ id: String(user._id), name: memberName(user), email });
    }
  }
  return recipients;
}

export async function reviewEmail(input: Draft): Promise<Preview> {
  const id = randomUUID();
  const key = await campaignKey(id);
  if (!input || typeof input.subject !== "string" || !input.subject.trim() || input.subject.length > 180 ||
      /[\r\n]/.test(input.subject) || typeof input.message !== "string" || !input.message.trim() || input.message.length > 20000 ||
      typeof input.eventId !== "string" || (input.eventId && !isObjectIdOrHexString(input.eventId)) ||
      !["update", "promotion"].includes(input.purpose)) throw new Error("Check your message and audience.");
  const draft: Draft = { subject: input.subject.trim(), message: input.message.trim(), eventId: input.eventId, purpose: input.purpose };
  const recipients = await audience(draft);
  if (recipients.length) {
    // Freeze recipients and text at preview time. The browser never supplies addresses for delivery.
    const entries: Record<string, string> = { draft: JSON.stringify(draft) };
    for (let i = 0; i < recipients.length; i += batchSize) {
      entries["batch:" + i / batchSize] = JSON.stringify(recipients.slice(i, i + batchSize));
    }
    const stored = await getRedis().multi().hset(key, entries).expire(key, lifetime).exec();
    if (!stored || stored.some(([error]) => error)) throw new Error("Could not prepare the campaign.");
  }
  return { id, recipients };
}

export async function sendEmailBatch(id: string, index: number): Promise<Delivery[]> {
  const key = await campaignKey(id);
  if (!Number.isSafeInteger(index) || index < 0) throw new Error("Invalid batch.");
  const redis = getRedis();
  const resultField = "result:" + index;
  const [rawDraft, rawBatch, existing] = await redis.hmget(key, "draft", "batch:" + index, resultField);
  if (!rawDraft || !rawBatch) throw new Error("Review this email again.");
  if (existing) return JSON.parse(existing);
  if (index > 0 && !await redis.hexists(key, "result:" + (index - 1))) {
    throw new Error("Finish the previous batch first.");
  }
  const draft: Draft = JSON.parse(rawDraft);
  const batch: Recipient[] = JSON.parse(rawBatch);
  const current = await audience(draft, batch.map(person => person.id));
  const addresses = new Map(current.map(person => [person.id, person.email]));
  const eligible = batch.filter(person => addresses.get(person.id) === person.email);

  // Claim once, even on double clicks and retries after a dropped response.
  const claimed = await redis.eval(`
    if redis.call('HEXISTS', KEYS[1], ARGV[1]) == 0 then return 0 end
    if redis.call('HSETNX', KEYS[1], ARGV[2], '1') == 0 then return 0 end
    redis.call('EXPIRE', KEYS[1], ARGV[3])
    return 1`, 1, key, "batch:" + index, "started:" + index, String(lifetime));
  if (claimed !== 1) throw new Error("Batch already started or expired.");
  const sent = await sendBulkMail(draft, eligible);
  const outcomes = new Map(sent.map(row => [row.id, row]));
  const results: Delivery[] = batch.map(({ id }) => outcomes.get(id) ?? { id, status: "skipped" });
  await redis.hset(key, resultField, JSON.stringify(results));
  return results;
}

// A refresh restores the last reviewed list and recorded outcomes, never a new audience.
export async function deliveryProgress(id: string) {
  const key = await campaignKey(id);
  const data = await getRedis().hgetall(key);
  if (!data.draft || !data["started:0"]) return null;
  const draft: Draft = JSON.parse(data.draft);
  const recipients: Recipient[] = [];
  const results: Delivery[] = [];
  for (let i = 0; data["batch:" + i]; i++) {
    recipients.push(...JSON.parse(data["batch:" + i]));
    if (data["result:" + i]) results.push(...JSON.parse(data["result:" + i]));
  }
  const event = draft.eventId ? await Event.findById(draft.eventId).select("title").lean() : null;
  const label = draft.eventId ? event?.title ?? "Selected event" : "All users";
  return { id, recipients, draft, label, results };
}
