import { connectDB } from "@/config/mongodb.config";
import Admin from "@/model/admin.model";

export async function getAdminByEmail(email: string) {
  await connectDB();
  return Admin.findOne({ email, role: "ADMIN" }).select("+password");
}

export async function getAdminById(id: string) {
  await connectDB();
  return Admin.findOne({ _id: id, role: "ADMIN" })
    .select("firstName lastName email phone role gender bio createdAt").lean();
}
