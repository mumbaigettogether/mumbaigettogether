import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle py-6 text-xs text-foreground-muted">
      <span>Mumbai Get Together</span>
      <div className="flex gap-5">
        <Link className="hover:text-primary" href="/about">About</Link>
        <Link className="hover:text-primary" href="/contact">Contact</Link>
      </div>
    </footer>
  );
}
