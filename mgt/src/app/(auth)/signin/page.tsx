import type { Metadata } from "next";
import AuthForm from "./AuthForm";
import { redirect } from "next/navigation";
import { currentMember } from "@/lib/profile-auth";
import { auth } from "@/auth";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Sign up or log in",
  robots: { index: false, follow: false },
  description: "Join Mumbai Get Together or log in to your account.",
};

async function SignupSession({ searchParams }: PageProps<"/signin">) {
  const { onboarding, error } = await searchParams;
  const returning = onboarding === "google" && !error;
  const google = returning ? (await auth())?.google : undefined;
  if (google && (await currentMember())?.phone) redirect("/");
  return <AuthForm initialGoogle={google} needsConsent={error === "consent"} failed={(!!error && error !== "consent") || (returning && !google)} />;
}

export default function SignIn(props: PageProps<"/signin">) {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center py-6 text-foreground [color-scheme:dark]">
      <div aria-hidden className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#ff800a18,transparent_65%)]" />
      <Suspense fallback={<p role="status">Loading…</p>}>
        <SignupSession {...props} />
      </Suspense>
    </main>
  );
}
