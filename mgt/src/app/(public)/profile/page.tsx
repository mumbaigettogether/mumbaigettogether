import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentMember } from "@/lib/profile-auth";
import { publicProfile } from "@/lib/profile";
import Settings from "./Settings";

export const metadata = { title: "Profile" };

async function Account() {
  const user = await currentMember();
  if (!user) redirect("/signin");
  return <Settings initial={publicProfile(user)} />;
}

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-lg py-6 text-foreground [color-scheme:dark]">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_85%_480px_at_50%_0%,#aa4708,transparent)]" />
      <Suspense fallback={<p className="text-center">Loading profile…</p>}>
        <Account />
      </Suspense>
    </div>
  );
}
