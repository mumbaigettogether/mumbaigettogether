"use client";

import { Bookmark } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

export default function SaveEvent({ id, title }: { id: string; title: string }) {
  const key = "mgt:saved-event:" + id;
  const saved = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
  }, () => false);
  return (
    <button type="button" aria-pressed={saved} aria-label={"Save " + title}
      title={saved ? "Remove bookmark" : "Save on this device"}
      onClick={() => {
        try {
          if (saved) localStorage.removeItem(key);
          else localStorage.setItem(key, "1");
          window.dispatchEvent(new Event("storage"));
        } catch { window.alert("Allow browser storage to save events on this device."); }
      }}
      className="absolute top-3 right-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-black/70 text-white backdrop-blur-lg transition hover:text-primary-300 active:scale-95 aria-pressed:text-primary-400">
      <Bookmark size={18} fill={saved ? "currentColor" : "none"}/>
    </button>
  );
}
