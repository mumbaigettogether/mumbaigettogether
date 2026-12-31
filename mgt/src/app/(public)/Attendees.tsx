"use client";

import { useRef } from "react";
import { UsersRound, X } from "lucide-react";
import Avatar from "@/components/ui/Avatar";

export type Attendee = { firstName: string; picture?: string };

export default function Attendees({ people, total, title }: { people: Attendee[]; total: number; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const count = total.toLocaleString("en-IN") + " attending";
  if (!people.length) {
    return <span className="flex items-center gap-2 text-sm text-foreground-secondary">
      <UsersRound size={18} className="text-primary-400"/>{count}
    </span>;
  }
  return <>
    <button type="button" aria-haspopup="dialog" aria-label={"See who’s attending " + title + " (" + total + ")"}
      onClick={() => dialog.current?.showModal()}
      className="relative z-10 flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-full text-xs text-foreground-secondary hover:text-primary-300">
      <span className="flex -space-x-2">
        {people.slice(0, 4).map((person, i) => (
          <span className="rounded-full border-2 border-card" title={person.firstName} key={i}>
            <Avatar picture={person.picture} size={24}/>
          </span>
        ))}
      </span>
      <span>{count}</span>
    </button>
    <dialog ref={dialog} aria-label={"Attending " + title}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="fixed inset-0 m-auto max-h-[75dvh] w-[min(400px,90vw)] rounded-3xl border border-white/10 bg-card text-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm">
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-4">
          <div><h3 className="text-xl font-semibold">{count}</h3><p className="mt-1 text-sm text-foreground-muted">{title}</p></div>
          <button type="button" aria-label="Close attendees" onClick={() => dialog.current?.close()} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-card-active"><X size={18}/></button>
        </div>
        <ul className="divide-y divide-border">
          {people.map((person, i) => <li key={i} className="flex items-center gap-3 py-3">
            <Avatar picture={person.picture} size={34}/>{person.firstName}
          </li>)}
        </ul>
      </div>
    </dialog>
  </>;
}
