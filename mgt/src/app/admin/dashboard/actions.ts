"use server";

import { currentAdmin } from "@/lib/admin";
import Event from "@/model/event.model";
import User from "@/model/user.model";
import Booking from "@/model/booking.model";
import mongoose from "mongoose";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const base = "/admin/dashboard";

export async function save(action: string, id: string, previous: string, form: FormData) {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");
  if (id && !mongoose.isObjectIdOrHexString(id)) return "Invalid record.";
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const date = (key: string) => read(key) ? new Date(read(key) + ":00+05:30") : undefined;
  let destination = base;
  try {
    if (action === "event") {
      const event = id ? await Event.findById(id).select("+meetingUrl") : new Event({ createdBy: admin._id });
      if (!event) return "This event no longer exists.";
      const capacity = Number(read("capacity"));
      if (!/^\d+(\.\d{1,2})?$/.test(read("price"))) return "Enter the price in rupees, to two decimal places.";
      if (id && capacity < await Booking.countDocuments({ event: id, status: "confirmed" })) {
        return "Capacity cannot be less than the number of confirmed participants.";
      }
      event.set({
        title: read("title"), category: read("category"), description: read("description"),
        mode: read("mode"), status: read("status"), coverImageUrl: read("coverImageUrl") || undefined,
        startsAt: date("startsAt"), endsAt: date("endsAt"), registrationClosesAt: date("registrationClosesAt"),
        capacity, priceInPaise: Math.round(Number(read("price")) * 100),
        venue: read("mode") === "online" ? undefined : {
          name: read("venue"), address: read("address"), mapUrl: read("mapUrl") || undefined,
        },
        meetingUrl: read("mode") === "offline" ? undefined : read("meetingUrl") || undefined,
      });
      await event.save();
      destination += "/events/" + event.id;
    } else if (action === "user") {
      const user = await User.findById(id);
      if (!user) return "Member not found.";
      if (read("dob") && new Date(read("dob")) > new Date()) return "Date of birth must be in the past.";
      user.set({
        firstName: read("firstName"), lastName: read("lastName"), phone: read("phone") || undefined,
        gender: read("gender") || undefined, dob: read("dob") || undefined, bio: read("bio") || undefined,
      });
      await user.save();
      destination += "/users/" + id;
    } else if (action === "booking") {
      const booking = await Booking.findById(id);
      if (!booking) return "Booking not found.";
      const operation = read("operation");
      if (operation === "cancel" && ["pending", "confirmed"].includes(booking.status) &&
          !booking.checkedInAt && ["pending", "free", "failed"].includes(booking.paymentStatus)) {
        booking.status = "cancelled";
      } else if (operation === "check-in" && booking.status === "confirmed" && !booking.checkedInAt) {
        booking.checkedInAt = new Date();
      } else if (operation === "undo" && booking.checkedInAt) {
        booking.checkedInAt = undefined;
      } else return "This action is unavailable for the current booking.";
      await booking.save();
      destination += "/bookings/" + id;
    } else return "Unsupported action.";
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) return Object.values(error.errors).map(e => e.message).join(" ");
    if (error instanceof mongoose.Error.VersionError) return "This record changed. Refresh before saving.";
    return "Could not save the changes. Please try again.";
  }
  revalidatePath(base, "layout");
  redirect(destination + "?saved=1");
}
