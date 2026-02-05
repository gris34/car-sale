'use client'

import { useState } from "react"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { MobileMenu } from "@/components/layout/MobileMenu"

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    return (
        <div className="relative flex min-h-screen bg-[#061019] text-slate-100">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#0C7779/14%,transparent_60%),radial-gradient(circle_at_bottom_right,#3BC1A8/12%,transparent_65%)] opacity-70"
            />
            <Sidebar className="relative z-10 hidden w-72 flex-shrink-0 md:flex" />
            <MobileMenu open={mobileMenuOpen} onOpenChange={setMobileMenuOpen} />
            <div className="relative z-10 flex min-w-0 flex-1 flex-col">
                <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />
                <main className="flex-1 overflow-y-auto px-6 py-8 md:px-10 md:py-10">
                    <div className="mx-auto w-full max-w-7xl space-y-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}
