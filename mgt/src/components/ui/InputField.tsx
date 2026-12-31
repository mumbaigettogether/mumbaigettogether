import { useState, type ComponentProps } from "react";

export const fieldStyle = "h-12 w-full min-w-0 rounded-full border border-border bg-card-inset px-4 text-base text-foreground outline-none placeholder:text-foreground-disabled focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm";

export default function InputField({ label, type, ...props }: ComponentProps<"input"> & { label: string }) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  return (
    <div className="relative min-w-0">
      <label className="grid gap-2 text-sm text-foreground-secondary">
        {label}
        <input {...props} type={password && visible ? "text" : type}
          className={fieldStyle + (password ? " pr-12" : "")} />
      </label>
      {password && (
        <button type="button" aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-1 bottom-0 grid size-12 place-items-center text-foreground-muted hover:text-primary"
          onClick={() => setVisible(!visible)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {!visible && <path d="M3 3L21 21" />}
          </svg>
        </button>
      )}
    </div>
  );
}
