import type { ComponentProps } from "react";

export type AuthButtonProps = ComponentProps<"button"> & { loading?: boolean };

export default function AuthButton({ loading, children, disabled, className, ...props }: AuthButtonProps) {
  return (
    <button {...props} disabled={disabled || loading} aria-busy={loading}
      className={"flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold transition enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 " +
        (className ?? "bg-primary text-background hover:bg-primary-400")}>
      {loading ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Please wait…</> : children}
    </button>
  );
}
