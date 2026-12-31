import { privateMetadata } from "@/lib/metadata";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthForm from "../(auth)/signin/AuthForm";
import { currentAdmin } from "@/lib/admin";

export const metadata = privateMetadata("Admin sign in", "Staff access to the Mumbai Get Together dashboard.");

async function Login({ searchParams }: PageProps<"/admin">) {
  if (await currentAdmin()) redirect("/admin/dashboard");
  return <AuthForm admin failed={!!(await searchParams).error} />;
}

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <div className="admin-login grid min-h-dvh place-items-center py-6">
      <Suspense fallback="Loading…"><Login {...props} /></Suspense>
    </div>
  );
}
