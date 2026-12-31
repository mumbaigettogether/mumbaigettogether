"use client";

import { useSyncExternalStore } from "react";

function subscribe(update: () => void) {
  const timer = window.setInterval(update, 60_000);
  document.addEventListener("visibilitychange", update);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", update);
  };
}

function greeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function Greeting() {
  const message = useSyncExternalStore(subscribe, greeting, () => "Welcome back");
  return <span className="block text-xs font-normal text-white/85">{message} <span aria-hidden>👋</span></span>;
}
