"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { Mail, Megaphone, Inbox, UsersRound, CalendarDays, Ticket, ChartNoAxesCombined, LogOut, Plus, List, House, CircleUserRound, UserPlus } from "lucide-react";
import Logo from "@/components/ui/Logo";
import LiveUpdates from "./LiveUpdates";

const base = "/admin/dashboard";
const sections = [
  { icon: UsersRound, name: "Users", path: "", items: [["All users", ""], ["Verified", "?filter=verified"], ["Unverified", "?filter=pending"]] },
  { icon: UserPlus, name: "Create", path: "/create", items: [["Create user", ""], ["Create admin", "?role=admin"]] },
  { icon: CalendarDays, name: "Events", path: "/events", items: [["All events", ""], ["Create event", "/new"], ["Published", "?filter=published"], ["Drafts", "?filter=draft"]] },
  { icon: Ticket, name: "Bookings", path: "/bookings", items: [["All bookings", ""], ["Confirmed", "?filter=confirmed"], ["Pending", "?filter=pending"], ["Refunded", "?filter=refunded"]] },
  { icon: Inbox, name: "Queries", path: "/queries", items: [["All queries", ""]] },
  { icon: Megaphone, name: "Marketing", path: "/marketing", items: [["Email", "/email"]] },
  { icon: ChartNoAxesCombined, name: "Reports", path: "/reports", items: [["Overview", ""], ["Last 30 days", "?days=30"], ["Last 90 days", "?days=90"]] },
  { icon: CircleUserRound, name: "Profile", path: "/profile", items: [["My profile", ""]] },
];

export default function Sidebar({ name, email }: { name: string; email: string }) {
  const path = usePathname().slice(base.length);
  const query = useSearchParams();
  const [collapsed, setCollapsed] = useState<string>();
  const section = sections.find(item => item.path && path.startsWith(item.path)) ?? sections[0];
  const expanded = collapsed !== section.name;
  function sectionLink(suffix: string) {
    const route = base + section.path;
    if (section.path !== "/reports" || !query.get("eventId") || !suffix) return route + suffix;
    const params = new URLSearchParams(suffix);
    params.set("eventId", query.get("eventId")!);
    if (query.get("audience") === "checked-in") params.set("audience", "checked-in");
    return route + "?" + params;
  }
  const active = path === "/create" && query.get("role") === "admin" ? "?role=admin"
    : section.path === "/marketing" ? "/email" : path === "/events/new" ? "/new" : query.get("days") ? "?days=" + query.get("days")
    : query.get("filter") ? "?filter=" + query.get("filter") : "";
  return (
    <aside className="flex shrink-0 flex-col border-b border-border-subtle bg-card-subtle lg:flex-row lg:border-r lg:border-b-0">
      <nav aria-label="Admin" className="flex items-center justify-between gap-1 border-border-subtle bg-card-inset p-2 lg:w-[74px] lg:flex-col lg:justify-start lg:gap-2 lg:overflow-auto lg:border-r lg:py-6">
        <Link href={base} className="shrink-0 lg:mb-7" aria-label="Dashboard"><Logo /></Link>
        <div className="min-w-0 overflow-x-auto py-1 [scrollbar-width:none] lg:shrink-0 lg:overflow-visible lg:py-0">
          <div className="admin-sections relative isolate flex w-fit gap-1 lg:flex-col lg:gap-2"
            style={{ "--index": sections.indexOf(section) } as CSSProperties}>
            <span className="admin-selection absolute top-0 left-0 -z-10 size-12 rounded-xl bg-primary lg:size-14" aria-hidden/>
            {sections.map(({ name, icon: Icon, path: route }) => {
              const destination = route + (route === "/marketing" ? "/email" : "");
              const current = path === destination && !query.size;
              return (
                <Link key={name} href={base + destination} title={name}
                  aria-current={section.name === name ? "page" : undefined}
                  aria-expanded={current ? expanded : undefined}
                  aria-controls={current ? "admin-drawer" : undefined}
                  onNavigate={event => {
                    if (current) event.preventDefault();
                    setCollapsed(current && expanded ? name : undefined);
                  }}
                  className="flex size-12 shrink-0 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-foreground-muted hover:text-foreground aria-[current]:text-background lg:size-14">
                  <Icon size={19} />{name}
                </Link>
              );
            })}
          </div>
        </div>
        <Link className="hidden text-foreground-muted hover:text-primary lg:mt-auto lg:block" href="/" title="Public site"><House size={19} /></Link>
        <button title="Log out" aria-label="Log out" className="shrink-0 p-2 text-foreground-muted hover:text-error-400 lg:mt-3" onClick={() => signOut({ redirectTo: "/admin" })}><LogOut size={19} /></button>
      </nav>
      <div id="admin-drawer" hidden={!expanded} className="flex gap-1 overflow-auto px-3 pb-2 lg:w-[202px] lg:flex-col lg:py-7">
        <div className="mb-7 hidden px-3 lg:block"><span className="eyebrow">MGT ADMIN</span><h2 className="mt-1 text-lg font-semibold">{section.name}</h2></div>
        {section.items.map(([label, suffix]) => (
          <Link key={label} href={sectionLink(suffix)} aria-current={active === suffix ? "page" : undefined}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] font-medium whitespace-nowrap text-foreground-muted hover:bg-card-hover hover:text-foreground aria-[current]:bg-primary/10 aria-[current]:text-primary-300">
            {suffix === "/email" ? <Mail size={15}/> : suffix === "/new" ? <Plus size={16} /> : <List size={15} />}{label}
          </Link>
        ))}
        <div className="flex lg:mt-auto lg:block"><LiveUpdates/></div>
        <Link href={base + "/profile"} className="hidden border-t border-border-subtle px-2 pt-5 hover:text-primary lg:block">
          <strong className="block truncate">{name}</strong><span title={email} className="block truncate text-xs text-foreground-muted">{email}</span>
        </Link>
      </div>
    </aside>
  );
}
