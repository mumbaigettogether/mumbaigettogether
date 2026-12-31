"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/config/mongodb.config";
import { currentMember } from "@/lib/profile-auth";
import Query from "@/model/querymodel";

export async function submitQuery(data: FormData) {
  const read = (key: string) => String(data.get(key) ?? "").trim();
  try {
    const member = await currentMember();
    const query = new Query({
      member: member?._id,
      name: member ? [member.firstName, member.lastName].filter(Boolean).join(" ") : read("name"),
      email: member?.email ?? read("email"),
      contact: member?.phone || read("contact").replace(/[\s()-]/g, ""),
      message: read("message"),
    });
    await connectDB();
    await query.save();
    revalidatePath("/admin/dashboard/queries");
    return "";
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      const { errors } = error;
      if (errors.name) return "Please enter your name.";
      if (errors.email) return "Enter a valid email address.";
      if (errors.contact) return "Enter a 10-digit phone number, optionally starting with +91.";
      if (errors.message) return "Enter a message of up to 3,000 characters.";
    }
    return "We couldn’t save your message. Try again or email us directly.";
  }
}
