import { contact } from "@/lib/contact";
﻿import Link from "next/link";
import { policies } from "@/lib/policies";
import Logo from "@/components/ui/Logo";

const columns = [
  { title: "Quick links", links: [["Home", "/"], ["Events", "/events"], ["My bookings", "/profile?tab=bookings"], ["My profile", "/profile"]] },
  { title: "Policies", links: policies.map(p => [p.label, "/legal/" + p.slug]) },
  { title: "Support", links: [["About us", "/about"], ["Contact us", "/contact"], ["FAQs", "/#faq"]] },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 pt-10 pb-6 text-sm text-foreground-muted sm:mt-24">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-[1.4fr_.8fr_1.3fr_.7fr_auto]">
        <div className="col-span-2 md:col-span-3 xl:col-span-1">
          <Link href="/" className="inline-flex items-center gap-3 text-base font-bold text-foreground"><Logo/>Mumbai Get Together</Link>
          <p className="mt-4 max-w-64 leading-6">Meet new people in Mumbai through game nights, social meetups and outdoor adventures.</p>
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title} className="space-y-3">
            <h2 className="mb-4 text-base font-semibold text-foreground">{title}</h2>
            {links.map(([label, href]) => <Link key={href} className="block w-fit leading-5 transition hover:text-primary-300" href={href}>{label}</Link>)}
          </nav>
        ))}
        <div className="col-span-2 space-y-3 md:col-span-3 xl:col-span-1">
          <h2 className="mb-4 text-base font-semibold text-foreground">Follow us</h2>
          <a href={contact.instagram.href} target="_blank" rel="noreferrer"
            className="flex w-fit items-center gap-3 hover:text-white">
            <span className="grid size-10 place-items-center rounded-xl bg-linear-to-tr from-amber-400 via-pink-600 to-violet-600 text-white"><contact.instagram.Icon size={25}/></span>
            {contact.instagram.text}
          </a>
          <a className="flex w-fit items-center gap-2 pt-2 hover:text-white" href={contact.phone.href}><contact.phone.Icon size={16} className="text-primary"/>{contact.phone.text}</a>
          <a className="flex w-fit items-center gap-2 break-all hover:text-white" href={contact.email.href}><contact.email.Icon size={16} className="shrink-0 text-primary"/>{contact.email.text}</a>
        </div>
      </div>
      <div className="mx-auto mt-9 flex max-w-[1440px] flex-wrap justify-between gap-3 border-t border-white/10 pt-5 text-xs">
        <span>© Mumbai Get Together</span><a href={contact.website.href}>{contact.website.text}</a>
      </div>
    </footer>
  );
}
