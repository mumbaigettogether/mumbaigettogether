"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";

export default function EventCover({ url, title }: { url?: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    // Event organizers can supply images from different hosts.
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt="" src={url} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)}
      className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"/>;
  }
  const palette = ["#d76520", "#445dc2", "#168573", "#ae4056", "#814cbc"];
  const color = palette[Array.from(title).reduce((sum, c) => sum + c.charCodeAt(0), 0) % palette.length];
  return (
    <div aria-hidden className="absolute inset-0 grid place-items-center overflow-hidden"
      style={{background: "radial-gradient(ellipse at 68% 25%, " + color + ", #141117 95%)"}}>
      <div className="absolute inset-0 opacity-30" style={{background:"repeating-radial-gradient(circle at 20% 115%,transparent 0 21px,#ffffff70 22px,transparent 23px)"}}/>
      <CalendarDays size={74} strokeWidth={1.3} className="-rotate-12 text-white/85" />
    </div>
  );
}
