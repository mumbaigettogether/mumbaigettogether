"use client";

import { useState } from "react";
import { ArrowLeft, Mail, Send, UsersRound } from "lucide-react";
import { batchSize, personalize, type Draft } from "@/lib/marketing";
import { reviewEmail } from "./actions";
import { summary, useDelivery, type Campaign } from "./DeliveryProvider";

const blank: Draft = { subject: "", message: "", purpose: "update", eventId: "" };

export default function Composer({ events }: { events: { id: string; label: string }[] }) {
  const { job, start, clear } = useDelivery();
  const [draft, setDraft] = useState(blank);
  const [review, setReview] = useState<Campaign | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sample, setSample] = useState(0);
  const campaign = job ?? review;
  const audience = events.find(e => e.id === draft.eventId)?.label ?? "All users";
  const update = (change: Partial<Draft>) => { setDraft({ ...draft, ...change }); setError(""); };

  async function preview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const result = await reviewEmail(draft);
      if (!result.recipients.length) {
        setError("No eligible recipients in this audience. Check the event and email type.");
        return;
      }
      setSample(0);
      setReview({ ...result, draft, label: audience });
    } catch {
      setError("Could not prepare the preview. Check your session and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (campaign) {
    const { recipients, draft: email } = campaign;
    const person = recipients[sample] ?? recipients[0];
    const batches = Math.ceil(recipients.length / batchSize);
    const results = new Map(job?.results.map(r => [r.id, r.status]));
    const status = !job ? "Confirm recipients" : job.state === "sending" ? "Sending email" : job.state === "complete" ? "Delivery summary" : "Sending interrupted";
    return <div className="space-y-5">
      <section className="panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2>{status}</h2>
            <p className="mt-1 text-foreground-muted">{campaign.label} · {email.purpose === "update" ? "Member update" : "Promotion"}</p>
          </div>
          <span className="pill">{recipients.length} recipients · {batches} {batches === 1 ? "batch" : "batches"}</span>
        </div>
        {job && <div aria-live="polite">
          <p className="font-semibold">{summary(job.results)}</p>
          <progress className="mt-3 h-2 w-full accent-primary" aria-label="Processed recipients" value={job.results.length} max={recipients.length}/>
          <p className="mt-2 text-xs text-foreground-muted">Sent means accepted by the mail server. Skipped recipients were no longer eligible.</p>
        </div>}
        {job?.state === "interrupted" && <p role="alert" className="text-amber-300">Sending paused. Resume checks the last batch before continuing. If a batch is still processing, wait before trying again. Results expire after an hour of inactivity.</p>}
        {(!job || job.state === "sending") && <p className="text-sm text-foreground-secondary">Keep this dashboard tab open until all batches finish. You can switch dashboard sections.</p>}
        <div className="flex flex-wrap gap-3">
          {!job ? <>
            <button className="action" onClick={() => setReview(null)}><ArrowLeft size={15}/>Edit message</button>
            <button className="action primary" onClick={() => start(campaign)}><Send size={15}/>Confirm and send to {recipients.length}</button>
          </> : <>
            {job.state === "interrupted" && <button className="action primary" onClick={() => start(job, job.results)}>Resume</button>}
            {job.state !== "sending" && <button className="action" onClick={() => { clear(); setReview(null); setDraft(blank); setSample(0); }}>New email</button>}
          </>}
        </div>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="panel min-w-0 p-5">
          <h2 className="flex items-center gap-2"><UsersRound size={18}/>Recipients</h2>
          <p className="mt-1 mb-4 text-xs text-foreground-muted">Select a recipient to see their personalised message.</p>
          <div className="max-h-96 divide-y divide-border-subtle overflow-y-auto">
            {recipients.map((r, i) => {
              const state = results.get(r.id);
              return <button key={r.id} aria-pressed={r.id === person.id} onClick={() => setSample(i)}
                className="flex w-full items-center justify-between gap-3 rounded-lg p-3 text-left hover:bg-card-hover aria-pressed:bg-primary/10">
                <span className="min-w-0 break-words">{r.name}<span className="block text-xs text-foreground-muted">{r.email}</span></span>
                <span className={"pill " + (state === "sent" ? "confirmed" : state === "failed" ? "failed" : "")}>{state ?? (job ? "Pending" : "Batch " + (Math.floor(i / batchSize) + 1))}</span>
              </button>;
            })}
          </div>
        </section>
        <MessagePreview name={person.name} email={email}/>
      </div>
    </div>;
  }

  return <div className="grid items-start gap-5 xl:grid-cols-[1.2fr_1fr]">
    <form onSubmit={preview} className="panel p-5 sm:p-6">
      <fieldset className="grid min-w-0 gap-5" disabled={busy}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Audience
            <select value={draft.eventId} onChange={e => update({eventId:e.target.value})}>
              <option value="">All users</option>
              <optgroup label="Confirmed participants by event">
                {events.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
              </optgroup>
            </select>
          </label>
          <label>Email type
            <select value={draft.purpose} onChange={e => update({purpose:e.target.value === "promotion" ? "promotion" : "update"})}>
              <option value="update">Member update</option><option value="promotion">Promotion</option>
            </select>
          </label>
        </div>
        <p className="-mt-2 text-xs leading-5 text-foreground-muted">
          {draft.purpose === "promotion" ? "Only verified members who opted in to offers and event news." : "For service and event updates to verified members. Choose Promotion for offers and invitations."}
          {draft.eventId && " Only confirmed bookings are included."}
        </p>
        <label>Subject
          <input required maxLength={180} placeholder="A quick update for @name" value={draft.subject} onChange={e => update({subject:e.target.value})}/>
        </label>
        <label>Message
          <textarea required rows={10} maxLength={20000} placeholder="Hi @name," value={draft.message} onChange={e => update({message:e.target.value})}/>
        </label>
        <p className="-mt-3 text-xs leading-5 text-foreground-muted">Use <code className="text-primary-300">@name</code> in the subject or body for each member’s full name. Send up to {batchSize} individual emails per batch.</p>
        {error && <p role="alert" className="text-error-400">{error}</p>}
        <button type="submit" className="action primary justify-self-start disabled:opacity-50" disabled={busy || !draft.subject.trim() || !draft.message.trim()}>
          <Mail size={16}/>{busy ? "Preparing…" : "Review recipients"}
        </button>
      </fieldset>
    </form>
    <MessagePreview name="Aarav Shah" email={draft} example/>
  </div>;
}

function MessagePreview({ name, email, example }: { name: string; email: Draft; example?: boolean }) {
  return <section className="panel space-y-4 p-5 sm:p-6">
    <h2>{example ? "Example preview" : "Preview for " + name}</h2>
    <div className="rounded-xl border border-border bg-card-inset p-5 break-words">
      <p className="eyebrow">Mumbai Get Together</p>
      <h3 className="mt-5 text-xl font-semibold">{personalize(email.subject.trim(), name) || "Your subject"}</h3>
      <p className="mt-4 text-sm leading-6 whitespace-pre-wrap text-foreground-secondary">{personalize(email.message.trim(), name) || "Your message will appear here."}</p>
      {email.purpose === "promotion" && <span className="mt-5 inline-block rounded-full bg-primary px-4 py-2 text-sm font-semibold text-black">Explore events</span>}
      <p className="mt-6 border-t border-border pt-4 text-xs text-foreground-muted">Manage email preferences · Contact us</p>
    </div>
  </section>;
}
