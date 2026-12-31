"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const pages = [
    { id: 0, href:'/', title: 'Home' },
    { id: 1, href:'/contact', title: 'Contact' },
    { id: 2, href:'/about', title: 'About' },
    { id: 3, href:'/events', title: 'Events' },
]

const Navbar = () => {

    const pathname = usePathname()

    return (
        <nav
        className="flex items-center justify-center gap-6">
            {pages.map((page) => {
                return (
                    <Link
                    key={page.id}
                    href={page.href}
                    className={`px-4 py-2 rounded-2xl transition-all font-normal ease-in ${
                        (pathname === page.href || pathname.startsWith(page.href + "/"))
                        ? "bg-primary/10 text-primary-300 font-semibold"
                        : "text-foreground-muted hover:bg-card-hover hover:text-foreground"
                    }`}
                    >
                        {page.title}
                    </Link>
                )
            })}
        </nav>
    )
}

export default Navbar;