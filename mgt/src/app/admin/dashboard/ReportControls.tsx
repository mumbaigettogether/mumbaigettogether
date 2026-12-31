"use client";

import { useState } from "react";
import { CalendarRange, ChevronDown, LoaderCircle } from "lucide-react";
import { useLiveSearch } from "@/components/ui/useLiveSearch";

type Props = {
  events: { id: string; label: string }[];
  initial: Record<string, string>;
};

export default function ReportControls({ events, initial }: Props) {
  const { fields, change, apply, pending } = useLiveSearch("/admin/dashboard/reports", initial);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const matches = events.filter(e => (e.label + " " + e.id).toLowerCase().includes(text.trim().toLowerCase()));
  const selected = events.find(e => e.id === fields.eventId);

  function choose(eventId: string) {
    setOpen(false);
    setText("");
    apply({ ...fields, eventId, audience: "" });
  }

  return <section className="panel flex flex-wrap items-end gap-3 p-4 print:hidden" aria-label="Customise report" aria-busy={pending}>
    <div className="relative min-w-0 flex-[2_1_240px]" onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <span className="mb-1.5 block text-[13px] text-foreground-secondary">Event</span>
      <button type="button" aria-expanded={open} onClick={() => { setText(""); setOpen(!open); }}
        className="flex min-h-11 w-full items-center gap-2 rounded-[10px] border border-border bg-background px-3 text-left">
        {pending ? <LoaderCircle size={16} className="animate-spin"/> : <CalendarRange size={16}/>}
        <span className="min-w-0 flex-1 truncate">{selected?.label ?? "All events and members"}</span><ChevronDown size={15}/>
      </button>
      {open && <div className="absolute z-30 mt-1 w-full space-y-1 rounded-xl border border-border bg-card-raised p-2 shadow-xl">
        <input autoFocus aria-label="Find an event by title or ID" placeholder="Event title or ID" value={text}
          onChange={e => {
            const value = e.target.value;
            setText(value);
            const exact = events.find(item => item.id === value.toLowerCase().trim());
            if (exact) choose(exact.id);
          }}
          onKeyDown={e => { if (e.key === "Enter" && matches.length === 1) choose(matches[0].id); }}/>
        <div className="max-h-64 overflow-y-auto">
          <button type="button" onClick={() => choose("")} className="w-full rounded-lg p-2 text-left hover:bg-card-hover">All events and members</button>
          {matches.map(event => <button type="button" key={event.id} onClick={() => choose(event.id)}
            className="block w-full rounded-lg p-2 text-left break-words hover:bg-card-hover">
            {event.label}<span className="block text-xs text-foreground-muted">{event.id}</span>
          </button>)}
          {!matches.length && <p className="p-2 text-foreground-muted">No matching events.</p>}
        </div>
      </div>}
    </div>
    <label className="flex-[1_1_140px]">Period
      <select value={fields.days ?? ""} onChange={e => change("days", e.target.value)}>
        <option value="">All time</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option>
      </select>
    </label>
    {fields.eventId && <label className="flex-[1_1_180px]">People
      <select value={fields.audience ?? ""} onChange={e => change("audience", e.target.value)}>
        <option value="">All confirmed</option><option value="checked-in">Checked in only</option>
      </select>
    </label>}
    {Object.values(fields).some(Boolean) && <button type="button" className="action" onClick={() => apply({})}>Reset</button>}
  </section>;
}
