import { privateMetadata } from "@/lib/metadata";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Ticket, UserRound } from "lucide-react";
import { currentMember } from "@/lib/profile-auth";
import { publicProfile } from "@/lib/profile";
import Settings from "./Settings";
import Bookings from "./Bookings";

export async function generateMetadata({ searchParams }: Props) {
  return (await searchParams).tab === "bookings"
    ? privateMetadata("My bookings", "View your reservations, payment status and meeting details.")
    : privateMetadata("Profile", "Manage your Mumbai Get Together account and preferences.");
}
type Props = { searchParams: Promise<{ tab?: string; page?: string }> };

async function Account({ searchParams }: Props) {
  const user = await currentMember();
  if (!user) redirect("/signin");
  const { tab, page } = await searchParams;
  const bookings = tab === "bookings";
  const item = "flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-foreground-secondary transition active:scale-95 aria-[current]:bg-primary aria-[current]:text-black";
  return <>
    <nav aria-label="My account" className="mb-7 grid grid-cols-2 rounded-full border border-white/10 bg-card/90 p-1">
      <Link href="/profile" aria-current={!bookings ? "page" : undefined} className={item}><UserRound size={17}/>Profile</Link>
      <Link href="/profile?tab=bookings" aria-current={bookings ? "page" : undefined} className={item}><Ticket size={17}/>Bookings</Link>
    </nav>
    {bookings ? <>
      <h1 className="mb-5 text-center text-xl font-semibold">My bookings</h1>
      <Bookings memberId={user._id} page={typeof page === "string" ? page : undefined}/>
    </> : <Settings initial={publicProfile(user)} showAccount={tab === "account"} />}
  </>;
}

export default function ProfilePage(props: Props) {
  return (
    <div className="mx-auto max-w-lg py-6 text-foreground [color-scheme:dark]">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_85%_480px_at_50%_0%,#aa4708,transparent)]" />
      <Suspense fallback={<p className="text-center">Loading profile…</p>}><Account {...props}/></Suspense>
    </div>
  );
}
