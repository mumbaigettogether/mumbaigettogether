import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowRight, Dices, Footprints, MessagesSquare } from "lucide-react";
import Skyline from "../events/Skyline";

export const metadata = pageMetadata("About us", "Discover Mumbai Get Together, a community for social meetups, games, treks and virtual events.", "/about");

const activities = [
  { Icon: MessagesSquare, title: "Social meetups", text: "Come on your own or bring a friend. Meet people from other parts of the city and find out what you have in common." },
  { Icon: Dices, title: "Games & virtual events", text: "A shared game gives you something to talk about from the first round. Look for virtual sessions when you can’t make the trip." },
  { Icon: Footprints, title: "Treks & outings", text: "Spend a day outdoors with the group. Check the event page for the meeting point, start time and what to bring." },
];

export default function About() {
  return (
    <article className="mx-auto max-w-7xl space-y-12 py-4 sm:space-y-16">
      <header className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#161313]">
        <Skyline/>
        <div className="absolute inset-0 bg-gradient-to-r from-[#161313] via-[#161313]/70 to-transparent"/>
        <div className="relative px-6 py-12 sm:p-14">
          <p className="mb-4 text-xs font-bold tracking-[.22em] text-primary-300 uppercase">About us</p>
          <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">Mumbai<br/>Get Together</h1>
          <Link href="/events" className="mt-8 inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary-400 active:scale-95">Explore events <ArrowRight size={17}/></Link>
        </div>
      </header>
      <section>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Meet people through things you enjoy.</h2>
        <p className="mt-4 max-w-2xl leading-7 text-foreground-secondary">Mumbai Get Together is a community for people who want to make friends in Mumbai. Whether you just moved here or grew up around the corner, pick an activity you’re curious about and join us.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {activities.map(({ Icon, title, text }) => (
            <div key={title} className="rounded-3xl border border-border-subtle bg-card p-6">
              <Icon className="mb-6 text-primary" size={28}/><h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-foreground-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
        <h2 className="text-2xl font-semibold tracking-tight">Have an idea for a meetup?</h2>
        <Link href="/contact" className="inline-flex items-center gap-2 font-medium text-primary-400 hover:underline">Get in touch <ArrowRight size={18}/></Link>
      </div>
    </article>
  );
}
