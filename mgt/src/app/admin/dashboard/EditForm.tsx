"use client";

import { startTransition, useActionState } from "react";
import { save } from "./actions";

export default function EditForm({ action, id = "", children, submit }: {
  action: "event" | "booking" | "user" | "create-admin" | "create-user"; id?: string; children?: React.ReactNode; submit: string;
}) {
  const [error, formAction, pending] = useActionState(save.bind(null, action, id), "");
  return (
    <form className="space-y-5" method="post" onSubmit={event => {
      event.preventDefault();
      if (pending || (submit === "Cancel booking" && !confirm("Cancel this booking?"))) return;
      // A form action resets uncontrolled fields even when the server returns a validation error.
      const data = new FormData(event.currentTarget);
      startTransition(() => formAction(data));
    }}>
      {children}
      {error && <p role="alert" className="text-sm text-error-400">{error}</p>}
      <button className="action primary" type="submit" disabled={pending}>{pending ? "Saving…" : submit}</button>
    </form>
  );
}
