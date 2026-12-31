"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Fields = Record<string, string>;

export function useLiveSearch(path: string, initial: Fields, onNavigate?: () => void) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Keep the user's latest edits visible while an older server response arrives.
  const fields = typing || pending ? draft : initial;

  useEffect(() => () => clearTimeout(timer.current), [path]);

  function cancel() {
    clearTimeout(timer.current);
    setTyping(false);
  }

  function apply(next: Fields) {
    cancel();
    setDraft(next);
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(next)) {
      const text = name === "q" ? value.trim() : value;
      if (text && name !== "page" && name !== "saved") params.set(name, text);
    }
    const target = path + (params.size ? "?" + params : "");
    onNavigate?.();
    if (target === window.location.pathname + window.location.search && !pending) return;
    startTransition(() => {
      if (window.location.pathname === path) router.replace(target, { scroll: false });
      else router.push(target);
    });
  }

  function change(name: string, value: string) {
    const next = { ...fields, [name]: value };
    if (name !== "q") return apply(next);
    clearTimeout(timer.current);
    setDraft(next);
    setTyping(true);
    const from = window.location.href;
    timer.current = setTimeout(() => {
      if (!pending && window.location.href !== from) return cancel();
      apply(next);
    }, 500);
  }

  return { fields, pending, change, apply, cancel };
}
