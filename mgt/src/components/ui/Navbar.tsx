"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House } from "lucide-react";

const primary = [
  { href: "/", title: "Home", Icon: House },
  { href: "/events", title: "Events", Icon: CalendarDays },
];
const desktop = [...primary, { href: "/about", title: "About" }, { href: "/contact", title: "Contact" }];

export default function Navbar({ mobile = false, searching = false }: { mobile?: boolean; searching?: boolean }) {
  const pathname = usePathname();
  const pages = mobile ? primary : desktop;
  const active = pages.findIndex(({ href }) => pathname === href || (href !== "/" && pathname.startsWith(href + "/")));
  const size = mobile ? "h-12 w-16" : "h-10 w-24";

  return (
    <div className="nav-glass pointer-events-auto relative isolate flex rounded-full p-1.5">
      <span aria-hidden className={"glass-selection absolute top-1.5 left-1.5 -z-10 rounded-full " + size}
        style={{ opacity: active < 0 || searching ? 0 : 1, transform: "translateX(" + Math.max(0, active) * 100 + "%)" }}/>
      {pages.map((page, i) => {
        const selected = !searching && active === i;
        const Icon = "Icon" in page ? page.Icon : null;
        return (
          <Link key={page.href} href={page.href} aria-label={page.title} aria-current={selected ? "page" : undefined}
            className={size + " grid place-items-center rounded-full text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-primary-300 motion-safe:transition motion-safe:duration-300 active:scale-95 aria-[current]:text-black"}>
            {mobile && Icon ? <Icon aria-hidden size={23} strokeWidth={selected ? 2.5 : 1.9}/> : page.title}
          </Link>
        );
      })}
    </div>
  );
}
