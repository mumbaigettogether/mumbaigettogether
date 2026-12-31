import { Suspense } from "react";
import { ArrowUpRight, Camera, Globe, Mail, Phone } from "lucide-react";
import { currentMember } from "@/lib/profile-auth";
import ContactForm from "./ContactForm";

export const metadata = { title: "Contact us", description: "Contact Mumbai Get Together about events, bookings and collaborations." };

const contacts = [
  { label: "Phone", text: "+91 99205 42330", href: "tel:+919920542330", Icon: Phone },
  { label: "Email", text: "mumbaigettogether@gmail.com", href: "mailto:mumbaigettogether@gmail.com", Icon: Mail },
  { label: "Instagram", text: "@mumbaigettogether_mgt", href: "https://www.instagram.com/mumbaigettogether_mgt/", Icon: Camera },
  { label: "Website", text: "www.mumbaigettogether.in", href: "https://www.mumbaigettogether.in", Icon: Globe },
];

async function MemberForm() {
  const user = await currentMember();
  return <ContactForm details={user ? {
    name: [user.firstName, user.lastName].filter(Boolean).join(" "),
    email: user.email, contact: user.phone ?? "",
  } : null}/>;
}

export default function Contact() {
  return (
    <section className="relative isolate mx-auto grid max-w-6xl items-start gap-10 py-7 md:py-14 lg:grid-cols-2 lg:gap-20">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_18%,#ff800a14,transparent_60%)]"/>
      <div className="min-w-0 lg:pt-8">
        <p className="mb-4 text-xs font-bold tracking-[.2em] text-primary-400 uppercase">Mumbai Get Together</p>
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Contact us<span className="text-primary">.</span></h1>
        <p className="mt-5 max-w-md leading-7 text-foreground-secondary">Have a question about an event, need help with a booking or want to host a meetup with us?</p>
        <address className="mt-6 divide-y divide-border-subtle not-italic">
          {contacts.map(({ label, text, href, Icon }) => (
            <a key={label} href={href} target={href.startsWith("https") ? "_blank" : undefined} rel="noreferrer"
              className="group flex items-center gap-3 py-4 transition hover:text-primary-300 sm:gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary-400"><Icon size={19}/></span>
              <span className="min-w-0 text-sm break-words sm:text-base"><span className="mb-1 block text-xs text-foreground-muted">{label}</span>{text}</span>
              <ArrowUpRight size={18} className="ml-auto shrink-0 text-foreground-muted group-hover:text-primary"/>
            </a>
          ))}
        </address>
      </div>
      <div className="min-w-0 rounded-[28px] border border-border bg-card p-5 shadow-xl sm:p-8 [&_input:disabled]:cursor-not-allowed [&_input:disabled]:text-foreground-muted">
        <Suspense fallback={<p className="min-h-80 text-foreground-muted">Loading contact form…</p>}><MemberForm/></Suspense>
      </div>
    </section>
  );
}
