import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"

import type { Metadata } from "next"

export const metadata: Metadata = {
    title: {
        default: "Mumbai Get Together",
        template: "%s | MGT"
    },
    description: "Welcome to Mumbai Get Together."
}

export default function PublicLayout({
    children
} : {
    children: React.ReactNode
}) {
    return (
        <>
            <Header />
            <main
            className="w-full flex-1">
                {children}
            </main>
            <Footer />
        </>
    )
}