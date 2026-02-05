'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, Car, Calculator, FileText, Settings, Wallet } from "lucide-react"

const sidebarLinks = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["admin"],
    },
    {
        title: "Clientes",
        href: "/clients",
        icon: Users,
        roles: ["admin", "operator"],
    },
    {
        title: "Inventario",
        href: "/inventory",
        icon: Car,
        roles: ["admin", "operator"],
    },
    {
        title: "Ventas y Cuotero",
        href: "/sales",
        icon: Calculator,
        roles: ["admin", "operator"],
    },
    {
        title: "Caja",
        href: "/collections",
        icon: Wallet,
        roles: ["admin", "operator"],
    },
    {
        title: "Configuración",
        href: "/settings",
        icon: Settings,
        roles: ["admin"],
    },
]

export function Sidebar({ className }: { className?: string }) {
    const pathname = usePathname()

    // TODO: Get user role from context
    const userRole = "admin" // Mock for now

    return (
        <aside
            className={cn(
                "flex flex-col border-r border-white/5 bg-[#0F1722]/95 backdrop-blur text-slate-200 min-h-full supports-[min-height:100dvh]:min-h-[100dvh]",
                className
            )}
        >
            <div className="px-6 pt-8 pb-6">
                <div className="rounded-2xl border border-white/5 bg-gradient-to-r from-[#005461]/60 via-[#0C7779]/45 to-[#249E94]/35 p-4 shadow-[0_18px_32px_rgba(0,0,0,0.45)]">
                    <p className="text-xs uppercase tracking-[0.35em] text-white/70">
                        Playa de Autos
                    </p>
                    <p className="mt-2 text-lg font-semibold text-white">
                        Panel Ejecutivo
                    </p>
                </div>
            </div>
            <nav className="flex flex-1 flex-col gap-6 px-4 pb-6">
                <div className="space-y-1">
                    <p className="px-4 text-xs uppercase tracking-[0.3em] text-white/40">
                        Operaciones
                    </p>
                    {sidebarLinks.filter(link => link.roles.includes(userRole) && link.href !== "/settings").map((link) => {
                        const Icon = link.icon
                        const isActive = pathname === link.href || pathname.startsWith(link.href + "/")
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-gradient-to-r from-[#005461]/40 via-[#0C7779]/30 to-transparent text-white shadow-[0_12px_28px_rgba(12,119,121,0.25)]"
                                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors",
                                        isActive && "border-transparent bg-gradient-to-br from-[#0C7779] to-[#3BC1A8] text-white"
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                                {link.title}
                            </Link>
                        )
                    })}
                </div>
                <div className="space-y-1">
                    <p className="px-4 text-xs uppercase tracking-[0.3em] text-white/40">
                        Configuración
                    </p>
                    {sidebarLinks.filter(link => link.roles.includes(userRole) && link.href === "/settings").map((link) => {
                        const Icon = link.icon
                        const isActive = pathname === link.href || pathname.startsWith(link.href + "/")
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-gradient-to-r from-[#005461]/40 via-[#0C7779]/30 to-transparent text-white shadow-[0_12px_28px_rgba(12,119,121,0.25)]"
                                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors",
                                        isActive && "border-transparent bg-gradient-to-br from-[#0C7779] to-[#3BC1A8] text-white"
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                                {link.title}
                            </Link>
                        )
                    })}
                </div>
            </nav>
            <div className="mt-auto space-y-4 px-6 pb-8">
                <div className="rounded-2xl border border-white/5 bg-[#0B161F]/85 p-4 text-xs text-slate-400">
                    <p className="font-semibold text-slate-200">Soporte</p>
                    <p className="mt-1 leading-relaxed text-slate-400">
                        ¿Necesitás ayuda? Escribí a soporte@playadeautos.com
                    </p>
                </div>
                <button className="flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-left text-sm text-white/80 transition hover:bg-white/10">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#005461] to-[#249E94] text-sm font-semibold text-white">
                        GS
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">Griselda S.</p>
                        <p className="truncate text-xs text-white/60">Ver perfil</p>
                    </div>
                </button>
            </div>
        </aside>
    )
}
