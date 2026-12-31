"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { Mail, Megaphone, Inbox, UsersRound, CalendarDays, Ticket, ChartNoAxesCombined, LogOut, Plus, List, House } from "lucide-react";
import Logo from "@/components/ui/Logo";

const base = "/admin/dashboard";
const sections = [
  { icon: UsersRound, name: "Users", path: "", items: [["All users", ""], ["Verified", "?filter=verified"], ["Unverified", "?filter=pending"]] },
  { icon: CalendarDays, name: "Events", path: "/events", items: [["All events", ""], ["Create event", "/new"], ["Published", "?filter=published"], ["Drafts", "?filter=draft"]] },
  { icon: Ticket, name: "Bookings", path: "/bookings", items: [["All bookings", ""], ["Confirmed", "?filter=confirmed"], ["Pending", "?filter=pending"], ["Refunded", "?filter=refunded"]] },
  { icon: Inbox, name: "Queries", path: "/queries", items: [["All queries", ""]] },
  { icon: Megaphone, name: "Marketing", path: "/marketing", items: [["Email", "/email"]] },
  { icon: ChartNoAxesCombined, name: "Reports", path: "/reports", items: [["Overview", ""], ["Last 30 days", "?days=30"], ["Last 90 days", "?days=90"]] },
];

export default function Sidebar({ name, email }: { name: string; email: string }) {
  const path = usePathname().slice(base.length);
  const query = useSearchParams();
  const section = sections.find(item => item.path && path.startsWith(item.path)) ?? sections[0];
  function sectionLink(suffix: string) {
    const route = base + section.path;
    if (section.path !== "/reports" || !query.get("eventId") || !suffix) return route + suffix;
    const params = new URLSearchParams(suffix);
    params.set("eventId", query.get("eventId")!);
    if (query.get("audience") === "checked-in") params.set("audience", "checked-in");
    return route + "?" + params;
  }
  const active = section.path === "/marketing" ? "/email" : path === "/events/new" ? "/new" : query.get("days") ? "?days=" + query.get("days")
    : query.get("filter") ? "?filter=" + query.get("filter") : "";
  return (
    <aside className="m-2 mb-0 flex shrink-0 flex-col gap-2 lg:m-4 lg:mr-0 lg:flex-row lg:gap-3">
      <nav aria-label="Admin" className="admin-rail flex items-center justify-between gap-1 p-2 lg:w-[78px] lg:flex-col lg:justify-start lg:gap-2 lg:overflow-auto lg:py-5">
        <Link href={base} className="shrink-0 lg:mb-6" aria-label="Dashboard"><Logo /></Link>
        <div className="min-w-0 overflow-x-auto py-1 [scrollbar-width:none] lg:shrink-0 lg:overflow-visible lg:py-0">
          <div className="admin-sections relative isolate flex w-fit gap-1 lg:flex-col lg:gap-2"
            style={{ "--index": sections.indexOf(section) } as CSSProperties}>
            <span className="glass-selection absolute top-0 left-0 -z-10 size-12 rounded-2xl lg:size-14" aria-hidden/>
            {sections.map(({ name, icon: Icon, path }) => (
              <Link key={name} aria-current={section.name === name ? "page" : undefined} title={name}
                href={base + path + (path === "/marketing" ? "/email" : "")} className="flex size-12 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-medium text-foreground-muted lg:size-14">
                <Icon size={19} />{name}
              </Link>
            ))}
          </div>
        </div>
        <Link className="hidden text-foreground-muted hover:text-primary lg:mt-auto lg:block" href="/" title="Public site"><House size={19} /></Link>
        <button title="Log out" aria-label="Log out" className="shrink-0 p-2 text-foreground-muted hover:text-error-400 lg:mt-3" onClick={() => signOut({ redirectTo: "/admin" })}><LogOut size={19} /></button>
      </nav>
      <div className="admin-drawer flex gap-1 overflow-auto p-1.5 lg:w-[202px] lg:flex-col lg:px-3 lg:py-6">
        <div className="mb-7 hidden px-3 lg:block"><span className="eyebrow">MGT ADMIN</span><h2 className="mt-1 text-lg font-semibold">{section.name}</h2></div>
        {section.items.map(([label, suffix]) => (
          <Link key={label} href={sectionLink(suffix)} aria-current={active === suffix ? "page" : undefined}
            className="flex items-center gap-2 rounded-full px-3 py-2.5 text-[13px] font-medium whitespace-nowrap text-foreground-muted">
            {suffix === "/email" ? <Mail size={15}/> : suffix === "/new" ? <Plus size={16} /> : <List size={15} />}{label}
          </Link>
        ))}
        <div className="mt-auto hidden border-t border-white/10 px-2 pt-5 lg:block">
          <strong className="block truncate">{name}</strong><span title={email} className="block truncate text-xs text-foreground-muted">{email}</span>
        </div>
      </div>
    </aside>
  );
}
