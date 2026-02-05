'use client'

import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/providers/auth-provider"
import { Menu, LogOut, Plus, Bell, Search } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export function Header({ onMobileMenuOpen }: { onMobileMenuOpen?: () => void }) {
    const { user, signOut } = useAuth()
    const today = format(new Date(), "EEEE d 'de' MMMM", { locale: es })

    return (
        <header className="sticky top-0 z-40 bg-[#061019]/90 px-6 pb-4 pt-6 backdrop-blur md:px-10">
            <div className="relative mt-2 overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-[#0F1722]/90 via-[#112533]/85 to-[#0E1A27]/85 px-6 py-6 shadow-[0_24px_48px_rgba(0,0,0,0.45)] backdrop-blur-md md:mt-0 md:px-8">
                <div className="absolute right-8 top-1/2 hidden h-24 w-24 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#005461]/45 to-[#3BC1A8]/35 blur-3xl md:block" />
                <div className="flex flex-col gap-5 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                    <div className="flex min-w-0 items-start gap-4 md:gap-6">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden border border-white/10 bg-white/10 text-white hover:bg-white/20"
                            onClick={onMobileMenuOpen}
                        >
                            <Menu className="h-5 w-5" />
                        </Button>
                        <div className="min-w-0">
                            <p className="text-xs uppercase tracking-[0.35em] text-white/60">Panel Ejecutivo</p>
                            <h1 className="mt-2 truncate text-2xl font-semibold text-white whitespace-nowrap md:text-3xl">
                                Hola, {user?.email?.split("@")[0] ?? "equipo"}
                            </h1>
                            <p className="text-sm text-slate-400 whitespace-nowrap md:whitespace-normal">{today}</p>
                        </div>
                    </div>
                    <div className="flex w-full flex-wrap items-center justify-end gap-3 md:gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-slate-200 transition hover:bg-white/10 md:flex"
                        >
                            <Search className="h-4 w-4" />
                            Buscar
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                        >
                            <Bell className="h-4 w-4" />
                        </Button>
                        <Button
                            className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#005461] via-[#0C7779] to-[#3BC1A8] px-5 py-2 text-sm font-medium text-white shadow-lg shadow-[#0C7779]/30 transition hover:shadow-xl md:inline-flex"
                        >
                            <Plus className="h-4 w-4" />
                            Registrar venta
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-slate-200 hover:bg-white/10"
                            onClick={signOut}
                        >
                            <LogOut className="h-4 w-4" />
                            Salir
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    )
}
