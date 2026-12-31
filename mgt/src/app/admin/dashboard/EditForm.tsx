"use client";

import { useActionState } from "react";
import { save } from "./actions";

export default function EditForm({ action, id = "", children, submit }: {
  action: "event" | "booking" | "user"; id?: string; children?: React.ReactNode; submit: string;
}) {
  const [error, formAction, pending] = useActionState(save.bind(null, action, id), "");
  return (
    <form className="space-y-5" action={formAction} onSubmit={event => {
      if (submit === "Cancel booking" && !confirm("Cancel this booking?")) event.preventDefault();
    }}>
      {children}
      {error && <p role="alert" className="text-sm text-error-400">{error}</p>}
      <button className="action primary" type="submit" disabled={pending}>{pending ? "Saving…" : submit}</button>
    </form>
  );
}
