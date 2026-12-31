"use client";

import { useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import InputField, { fieldStyle } from "@/components/ui/InputField";
import AuthButton from "@/components/ui/AuthButton";
import { submitQuery } from "./actions";

type Details = { name: string; email: string; contact: string };

export default function ContactForm({ details }: { details: Details | null }) {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    setError("");
    setSending(true);
    try {
      const message = await submitQuery(data);
      setError(message);
      setSent(!message);
    } catch {
      setError("Couldn’t reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) return (
    <div role="status" className="grid min-h-80 place-content-center gap-4 text-center">
      <CircleCheck className="mx-auto text-primary" size={42}/>
      <h2 className="text-2xl font-semibold">Message received</h2>
      <p className="text-sm text-foreground-muted">Thanks for getting in touch with Mumbai Get Together.</p>
      <button className="cursor-pointer text-primary-400 hover:underline" onClick={() => setSent(false)}>Send another message</button>
    </div>
  );

  return (
    <form onSubmit={submit} method="post" className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">Send a message</h2>
      <fieldset className="grid min-w-0 gap-4 disabled:opacity-70" disabled={sending}>
        <InputField name="name" label="Name" placeholder="Your full name" autoComplete="name" maxLength={100}
          required defaultValue={details?.name} disabled={!!details}/>
        <InputField name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254}
          required defaultValue={details?.email} disabled={!!details}/>
        <InputField name="contact" label="Contact number" type="tel" placeholder="10-digit phone number" autoComplete="tel" maxLength={20}
          required defaultValue={details?.contact} disabled={!!details?.contact}/>
        <label className="grid gap-2 text-sm text-foreground-secondary">Message
          <textarea name="message" required maxLength={3000} placeholder="How can we help?" rows={5}
            className={fieldStyle + " min-h-32 resize-y rounded-2xl py-3"}/>
        </label>
      </fieldset>
      {error && <p role="alert" className="text-sm text-error-400">{error}</p>}
      <AuthButton type="submit" loading={sending}>Send message <Send size={16}/></AuthButton>
    </form>
  );
}
