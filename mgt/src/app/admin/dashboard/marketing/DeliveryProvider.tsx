"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck, CircleAlert, LoaderCircle, X } from "lucide-react";
import { batchSize, type Delivery, type Draft, type Preview } from "@/lib/marketing";
import { deliveryProgress, sendEmailBatch } from "./actions";

const storageKey = "mgt:active-email";
function remember(id?: string) {
  try {
    if (id) sessionStorage.setItem(storageKey, id);
    else sessionStorage.removeItem(storageKey);
  } catch {
    // Storage may be disabled. Delivery can still finish in this tab.
  }
}

export type Campaign = Preview & { draft: Draft; label: string };
type Job = Campaign & { results: Delivery[]; state: "sending" | "complete" | "interrupted" };
const Context = createContext<{
  job: Job | null;
  start: (campaign: Campaign, processed?: Delivery[]) => Promise<void>;
  clear: () => void;
} | null>(null);

export function useDelivery() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing delivery provider");
  return value;
}

export function summary(results: Delivery[]) {
  const sent = results.filter(r => r.status === "sent").length;
  const failed = results.filter(r => r.status === "failed").length;
  return sent + " sent · " + failed + " failed · " + (results.length - sent - failed) + " skipped";
}

export default function DeliveryProvider({ children }: { children: ReactNode }) {
  const [job, setJob] = useState<Job | null>(null);
  const [visible, setVisible] = useState(false);
  const running = useRef(false);

  useEffect(() => {
    let disposed = false;
    async function restore() {
      try {
        const id = sessionStorage.getItem(storageKey);
        if (!id) return;
        const saved = await deliveryProgress(id);
        if (disposed || running.current || id !== sessionStorage.getItem(storageKey)) return;
        if (!saved) { remember(); return; }
        const complete = saved.results.length === saved.recipients.length;
        setJob({ ...saved, state: complete ? "complete" : "interrupted" });
        setVisible(!complete);
      } catch {
        // A different admin or an expired session cannot restore this campaign.
      }
    }
    void restore();
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    if (job?.state !== "complete") return;
    const timeout = setTimeout(() => setVisible(false), 12000);
    return () => clearTimeout(timeout);
  }, [job]);

  async function start(campaign: Campaign, processed: Delivery[] = []) {
    if (running.current) return;
    running.current = true;
    remember(campaign.id);
    let results = processed;
    setVisible(true);
    setJob({ ...campaign, results, state: "sending" });
    try {
      while (results.length < campaign.recipients.length) {
        const rows = await sendEmailBatch(campaign.id, results.length / batchSize);
        if (!rows.length) throw new Error("Missing delivery status.");
        results = results.concat(rows);
        setJob({ ...campaign, results, state: "sending" });
      }
      setJob({ ...campaign, results, state: "complete" });
    } catch {
      setJob({ ...campaign, results, state: "interrupted" });
    } finally {
      running.current = false;
      setVisible(true);
    }
  }

  const sending = job?.state === "sending";
  const interrupted = job?.state === "interrupted";
  const Icon = sending ? LoaderCircle : interrupted || job?.results.some(r => r.status !== "sent") ? CircleAlert : CircleCheck;
  return <Context.Provider value={{ job, start, clear: () => { if (!running.current) { remember(); setJob(null); setVisible(false); } } }}>
    {children}
    {visible && job && <div role="status" aria-live="polite" className="fixed right-4 bottom-5 z-[1100] flex w-[min(370px,calc(100vw-2rem))] items-start gap-3 rounded-2xl border border-border-strong bg-card-raised p-4 shadow-2xl print:hidden">
      <Icon size={21} className={"mt-0.5 shrink-0 " + (sending ? "animate-spin text-primary" : Icon === CircleCheck ? "text-emerald-400" : "text-amber-400")}/>
      <div className="min-w-0 flex-1">
        <strong>{sending ? "Sending emails" : interrupted ? "Sending interrupted" : "Email results"}</strong>
        <p className="mt-1 text-sm text-foreground-secondary">{summary(job.results)}</p>
        {sending && <progress aria-label="Emails processed" className="mt-2 h-1.5 w-full accent-primary" value={job.results.length} max={job.recipients.length}/>}
        {interrupted && <p className="mt-1 text-xs text-foreground-muted">Review the remaining batch in Marketing → Email.</p>}
      </div>
      <button type="button" aria-label="Dismiss email notification" className="text-foreground-muted" onClick={() => setVisible(false)}><X size={17}/></button>
    </div>}
  </Context.Provider>;
}
