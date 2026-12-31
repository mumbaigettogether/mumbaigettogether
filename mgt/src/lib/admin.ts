import { auth } from "@/auth";
import { getAdminById } from "@/controller/admin.controller";
import { connection } from "next/server";
import { cache } from "react";

export const currentAdmin = cache(async () => {
  await connection();
  const session = await auth();
  if (!session?.adminId) return null;
  return getAdminById(session.adminId);
});
