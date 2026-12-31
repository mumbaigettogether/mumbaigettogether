"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { deleteRecord } from "./actions";

type Props = { kind: "user" | "event"; id: string; label: string; expected: string };

export default function DeleteRecord(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/25 p-5">
      <div>
        <h2>Delete {props.kind}</h2>
        <p className="mt-1 text-foreground-muted">Pending and confirmed bookings must be resolved first.</p>
      </div>
      <button type="button" className="action text-red-400" onClick={() => setOpen(true)}>
        <Trash2 size={16}/>Delete {props.kind}
      </button>
      {open && <Confirmation {...props} close={() => setOpen(false)}/>}
    </section>
  );
}

function Confirmation({ kind, id, label, expected, close }: Props & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  useEffect(() => { dialog.current?.showModal(); }, []);
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState("");
  const [error, action, pending] = useActionState(deleteRecord.bind(null, kind, id), "");
  const identifier = kind === "user" ? "user email" : "event ID";
  async function copy() {
    try {
      await navigator.clipboard.writeText(expected);
      setNotice("Copied. Paste it below to confirm.");
    } catch {
      setNotice("Select the value above and copy it manually.");
    }
  }
  return (
    <dialog ref={dialog} aria-labelledby={title} onClose={close} onCancel={event => { if (pending) event.preventDefault(); }}
      className="m-auto w-[min(28rem,92vw)] rounded-2xl border border-border bg-card p-6 text-foreground backdrop:bg-black/75">
      <form action={action} className="space-y-4">
        <h2 id={title}>Permanently delete this {kind}?</h2>
        <p className="wrap-anywhere"><strong>{label}</strong> will be permanently deleted. Booking history will be kept. <span className="text-red-400">You can’t undo this.</span></p>
        <div className="flex items-center gap-2 rounded-xl bg-background p-3">
          <code className="min-w-0 flex-1 select-all wrap-anywhere">{expected}</code>
          <button type="button" className="action" onClick={copy}><Copy size={14}/>Copy</button>
        </div>
        {notice && <p role="status" className="text-sm text-foreground-muted">{notice}</p>}
        <label>Type or paste the exact {identifier} to confirm
          <input name="confirmation" required autoComplete="off" autoCapitalize="none" spellCheck={false}
            value={value} onChange={event => setValue(event.target.value)} readOnly={pending}/>
        </label>
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="action" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" disabled={pending || value !== expected}
            className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-40">
            {pending ? "Deleting…" : "Delete " + kind}
          </button>
        </div>
      </form>
    </dialog>
  );
}
