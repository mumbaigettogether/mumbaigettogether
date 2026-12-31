"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLiveSearch } from "@/components/ui/useLiveSearch";

export default function EventSearchForm({ params }: { params: Record<string, string> }) {
  const { fields, change, apply, pending } = useLiveSearch("/events", params);
  const input = useRef<HTMLInputElement>(null);
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const origin = slot.current;
    const dock = document.querySelector<HTMLElement>("[data-search-dock]");
    const field = input.current;
    if (!origin || !dock || !field) return;
    const placeholder = field.placeholder;

    // Measure the empty header space again when the account button changes size.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target = dock.getBoundingClientRect();
    let frame = 0;
    let pinned = false;
    const update = () => {
      const start = origin.getBoundingClientRect();
      const docking = target.width > 0 && start.top < 144;
      const hint = !target.width ? placeholder : docking && target.width < 190 ? "Search" : "Search events";
      if (field.placeholder !== hint) field.placeholder = hint;
      if (!docking) {
        origin.removeAttribute("data-docking");
        pinned = false;
        return;
      }
      if (pinned && start.top <= target.top) return;
      pinned = start.top <= target.top;
      // Finish narrowing before the field reaches the header controls.
      const progress = reduceMotion.matches ? Number(start.top <= 72) : Math.min(1, (144 - start.top) / 80);
      origin.toggleAttribute("data-docking", true);
      origin.style.setProperty("--search-top", Math.max(start.top, target.top) + "px");
      origin.style.setProperty("--search-left", start.left + (target.left - start.left) * progress + "px");
      origin.style.setProperty("--search-width", start.width + (target.width - start.width) * progress + "px");
      origin.style.setProperty("--compact", String(progress));
    };
    const schedule = () => {
      if (!frame && target.width) frame = requestAnimationFrame(() => { frame = 0; update(); });
    };
    const resize = new ResizeObserver(() => {
      target = dock.getBoundingClientRect();
      pinned = false;
      update();
    });
    resize.observe(dock);
    resize.observe(origin);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      field.placeholder = placeholder;
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <div ref={slot} className="event-search h-[58px] max-w-md">
      <form action="/events" role="search" aria-busy={pending} onSubmit={e => { e.preventDefault(); apply(fields); }} className="flex items-center rounded-full border border-white/20 bg-background/90 p-1.5 pl-5 backdrop-blur-lg focus-within:border-primary">
        {Object.entries(fields).map(([key, value]) => key !== "q" && value && <input key={key} type="hidden" name={key} value={value}/>)}
        <input ref={input} autoFocus={!!params.q} aria-label="Search events" type="search" name="q" value={fields.q ?? ""} onChange={e => change("q", e.target.value)} maxLength={80} placeholder="Event, category or venue"
          className="min-w-0 flex-1 outline-none placeholder:text-foreground-muted sm:text-sm"/>
        <button aria-label="Search" className="ml-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-black transition hover:bg-primary-400 active:scale-95">{pending ? <LoaderCircle className="animate-spin" size={20}/> : <Search size={20}/>}</button>
      </form>
    </div>
  );
}
