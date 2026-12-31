import type { IEvent } from "@/model/event.model";

export function when(value: Date, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) {
  return new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "Asia/Kolkata" }).format(value);
}

export function price(paise: number) {
  return paise === 0 ? "Free" : new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function locationLabel(event: Pick<IEvent, "venue" | "mode">) {
  if (event.mode === "online") return "Virtual";
  return (event.venue?.name || event.venue?.address || "Mumbai") + (event.mode === "hybrid" ? " + virtual" : "");
}

export function availability(event: Pick<IEvent, "capacity" | "registrationClosesAt" | "startsAt" | "isSample">, booked: number, now: Date) {
  if (event.isSample) return "Preview only";
  if ((event.registrationClosesAt ?? event.startsAt) <= now) return "Registration closed";
  const left = event.capacity - booked;
  if (left <= 0) return "Sold out";
  return left + (left === 1 ? " spot left" : " spots left");
}
