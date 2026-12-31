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
    <div className="grid min-h-dvh place-items-center">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#ff800a18,transparent_65%)]" />
      <Suspense fallback="Loading…"><Login {...props} /></Suspense>
    </div>
  );
}
