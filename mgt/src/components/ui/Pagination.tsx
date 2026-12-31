import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export function pageNumber(value: string | undefined, pages: number) {
  return Math.max(1, Math.min(pages, Math.floor(Number(value) || 1)));
}

export default function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null;
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  const button = "grid size-9 sm:size-10 place-items-center rounded-full border border-border bg-card text-sm transition hover:border-primary active:scale-95 aria-[current]:border-primary aria-[current]:bg-primary aria-[current]:text-background";
  return (
    <nav aria-label="Pagination" className="mt-9 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
      {page > 1 && <Link className={button} aria-label="Previous page" href={href(page-1)}><ChevronLeft size={17}/></Link>}
      {Array.from({length: Math.min(pages, 5)}, (_, i) => first + i).map(n =>
        <Link key={n} className={button} aria-label={"Page " + n} aria-current={page === n ? "page" : undefined} href={href(n)}>{n}</Link>)}
      {page < pages && <Link className={button} aria-label="Next page" href={href(page+1)}><ChevronRight size={17}/></Link>}
    </nav>
  );
}
