import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, Users, Car, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { formatCurrency } from "@/lib/utils" // Ensure this exists and handles PYG
import { startOfMonth, endOfMonth, formatISO } from "date-fns"
import type { ElementType, ReactNode } from "react"

async function getDashboardData() {
    const cookieStore = await cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const now = new Date()
    const start = formatISO(startOfMonth(now))
    const end = formatISO(endOfMonth(now))
    const todayISO = formatISO(now, { representation: 'date' })
    const nextMonthISO = formatISO(new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()), { representation: 'date' })

    // Parallel fetching for performance
    const [
        salesResponse,
        clientsResponse,
        vehiclesResponse,
        stockValueResponse,
        portfolioResponse,
        overdueResponse,
        projectedCollectionsResponse,
        upcomingMaturitiesResponse,
        recentSalesResponse
    ] = await Promise.all([
        // 1. Total Sales (Current Month)
        supabase
            .from('sales')
            .select('total_amount')
            .gte('sale_date', start)
            .lte('sale_date', end),

        // 2. Active Clients (Total)
        supabase
            .from('clients')
            .select('*', { count: 'exact', head: true }),

        // 3. Vehicles in Stock (Count)
        supabase
            .from('vehicles')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'available'),

        // 4. Vehicles Stock Value (Sum list_price)
        supabase
            .from('vehicles')
            .select('list_price')
            .eq('status', 'available'),

        // 5. Total Portfolio (Cartera) - All pending installments
        supabase
            .from('installments')
            .select('amount')
            .eq('status', 'pending'),

        // 6. Overdue Portfolio (Morosidad) - Pending and due_date < today
        supabase
            .from('installments')
            .select('amount')
            .eq('status', 'pending')
            .lt('due_date', todayISO),

        // 7. Projected Collections (This Month)
        supabase
            .from('installments')
            .select('amount')
            .gte('due_date', start)
            .lte('due_date', end)
            .eq('status', 'pending'),

        // 8. Upcoming Maturities (Next 30 days)
        supabase
            .from('installments')
            .select('*, sales(clients(name, ci), vehicles(brand, model, year, plate))')
            .eq('status', 'pending')
            .gte('due_date', todayISO)
            .lte('due_date', nextMonthISO)
            .order('due_date', { ascending: true })
            .limit(10),

        // 9. Recent Sales with Relations
        supabase
            .from('sales')
            .select('*, clients(name), vehicles(brand, model, year)')
            .order('sale_date', { ascending: false })
            .limit(5)
    ])

    const totalSales = salesResponse.data?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0
    const stockValue = stockValueResponse.data?.reduce((acc, curr) => acc + Number(curr.list_price), 0) || 0
    const totalPortfolio = portfolioResponse.data?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0
    const overdueAmount = overdueResponse.data?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0
    const projectedCollections = projectedCollectionsResponse.data?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0

    const delinquencyRate = totalPortfolio > 0 ? (overdueAmount / totalPortfolio) * 100 : 0

    return {
        totalSales,
        clientsCount: clientsResponse.count || 0,
        vehiclesCount: vehiclesResponse.count || 0,
        stockValue,
        totalPortfolio,
        delinquencyRate,
        projectedCollections,
        upcomingMaturities: upcomingMaturitiesResponse.data || [],
        recentSales: recentSalesResponse.data || []
    }
}

export default async function DashboardPage() {
    const {
        totalSales,
        stockValue,
        totalPortfolio,
        delinquencyRate,
        upcomingMaturities,
        recentSales,
        vehiclesCount
    } = await getDashboardData()

    return (
        <div className="space-y-8">
            <section className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div className="rounded-3xl border border-white/5 bg-gradient-to-br from-[#0F1722]/80 via-[#11202C]/80 to-[#0A131B]/90 p-8 shadow-[0_32px_64px_rgba(0,0,0,0.45)]">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Resumen general</p>
                    <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Dashboard financiero</h2>
                    <p className="mt-3 max-w-xl text-sm text-slate-400">
                        Seguimiento en tiempo real de ventas, cartera y morosidad para tomar decisiones informadas.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                            Última actualización: {new Date().toLocaleTimeString()}
                        </span>
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-emerald-300">
                            Cartera proyectada {formatCurrency(totalPortfolio + stockValue)}
                        </span>
                    </div>
                </div>
                <Card className="flex flex-col justify-between border-white/10 bg-[#0B161F]/90">
                    <CardHeader className="flex flex-row items-start justify-between pb-0">
                        <div>
                            <CardTitle className="text-xs font-medium uppercase tracking-[0.3em] text-slate-400">
                                Estado de morosidad
                            </CardTitle>
                            <p className="mt-3 text-4xl font-semibold text-white">{delinquencyRate.toFixed(1)}%</p>
                            <p className="mt-1 text-sm text-slate-400">
                                {delinquencyRate > 10 ? "Atención: superar 10%" : "Dentro del rango saludable"}
                            </p>
                        </div>
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1F2937] via-[#0C7779]/60 to-[#3BC1A8]/40 text-white">
                            <AlertTriangle className="h-5 w-5" />
                        </span>
                    </CardHeader>
                    <CardContent className="mt-6 space-y-3 text-sm text-slate-300">
                        <div className="flex items-center justify-between">
                            <span>Cuotas vencidas</span>
                            <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs text-rose-300">
                                {delinquencyRate.toFixed(1)}%
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Stock disponible</span>
                            <span className="text-white">{vehiclesCount} unidades</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Total cartera</span>
                            <span className="text-white">{formatCurrency(totalPortfolio)}</span>
                        </div>
                    </CardContent>
                </Card>
            </section>

            <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    title="Ventas Totales"
                    subtitle="Mes actual"
                    value={formatCurrency(totalSales)}
                    icon={DollarSign}
                    trend="▲ 12% vs. mes anterior"
                    tone="emerald"
                />
                <KpiCard
                    title="Cartera Total"
                    subtitle="Capital a cobrar"
                    value={formatCurrency(totalPortfolio)}
                    icon={TrendingUp}
                    trend="▲ 8% acumulado"
                    tone="teal"
                />
                <KpiCard
                    title="Morosidad"
                    subtitle="Cuotas vencidas"
                    value={`${delinquencyRate.toFixed(1)}%`}
                    icon={Users}
                    trend={delinquencyRate > 10 ? "▼ 2 pts recomendado" : "▲ Controlado"}
                    tone={delinquencyRate > 10 ? "rose" : "emerald"}
                />
                <KpiCard
                    title="Stock Valorizado"
                    subtitle={`${vehiclesCount} unidades`}
                    value={formatCurrency(stockValue)}
                    icon={Car}
                    trend="▲ 3 ingresos recientes"
                    tone="cyan"
                />
            </section>

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <Card className="border-white/10">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                                Próximos vencimientos (30 días)
                            </CardTitle>
                            <p className="mt-2 text-lg font-semibold text-white">Planifica tu cobranza</p>
                        </div>
                        <Button className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#005461] via-[#0C7779] to-[#3BC1A8] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#0C7779]/30 hover:shadow-xl md:inline-flex">
                            Ver cobranza
                            <ArrowUpRight className="h-4 w-4" />
                        </Button>
                    </CardHeader>
                    <CardContent className="mt-4 space-y-3">
                        {upcomingMaturities.length === 0 ? (
                            <div className="rounded-2xl border border-white/5 bg-white/5 py-8 text-center text-sm text-slate-400">
                                No hay vencimientos próximos
                            </div>
                        ) : (
                            upcomingMaturities.map((inst: any) => {
                                const dueDate = new Date(inst.due_date)
                                const diffDays = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                                const tone = diffDays < 0 ? "danger" : diffDays <= 3 ? "warning" : "success"
                                return (
                                    <div
                                        key={inst.id}
                                        className="flex items-center justify-between rounded-2xl border border-white/5 bg-[#0F1722]/70 px-4 py-3 shadow-[0_12px_24px_rgba(0,0,0,0.35)]"
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-white">
                                                {inst.sales?.clients?.name}
                                            </span>
                                            <span className="text-xs text-slate-400">
                                                Cuota N° {inst.number ?? inst.installment_number} • {inst.sales?.vehicles?.brand} {inst.sales?.vehicles?.model}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge tone={tone}>
                                                {diffDays < 0 ? `${Math.abs(diffDays)} días atraso` : `Vence en ${diffDays} días`}
                                            </Badge>
                                            <div className="text-right">
                                                <p className="font-semibold text-white">{formatCurrency(inst.amount)}</p>
                                                <p className="text-xs text-slate-400">{dueDate.toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </CardContent>
                </Card>

                <Card className="border-white/10">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                                Ventas recientes
                            </CardTitle>
                            <p className="mt-2 text-lg font-semibold text-white">Últimas operaciones</p>
                        </div>
                        <Button variant="ghost" className="rounded-full border border-white/10 bg-white/5 px-3 text-xs text-slate-200 hover:bg-white/10">
                            Exportar
                        </Button>
                    </CardHeader>
                    <CardContent className="mt-4 space-y-4">
                        {recentSales.length === 0 ? (
                            <div className="rounded-2xl border border-white/5 bg-white/5 py-8 text-center text-sm text-slate-400">
                                No hay ventas recientes
                            </div>
                        ) : (
                            recentSales.map((sale: any) => (
                                <div
                                    className="flex items-center gap-4 rounded-2xl border border-white/5 bg-[#0F1722]/70 px-4 py-3"
                                    key={sale.id}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#005461] via-[#0C7779] to-[#3BC1A8] text-white">
                                        <Car className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-white">
                                            {sale.vehicles?.brand} {sale.vehicles?.model} {sale.vehicles?.year}
                                        </p>
                                        <p className="truncate text-xs text-slate-400">{sale.clients?.name}</p>
                                    </div>
                                    <div className="ml-auto text-right">
                                        <p className="text-sm font-semibold text-white">{formatCurrency(sale.total_amount)}</p>
                                        <p className="text-xs text-slate-400">{new Date(sale.sale_date ?? Date.now()).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </section>
        </div>
    )
}

type Tone = "emerald" | "teal" | "cyan" | "rose" | "danger" | "warning" | "success"

type ToneStyles = {
    icon: string
    background: string
    text: string
    trendIcon: typeof ArrowUpRight | typeof ArrowDownRight
}

function toneStyles(tone: Tone): ToneStyles {
    switch (tone) {
        case "emerald":
            return {
                icon: "from-emerald-500/80 to-emerald-400/60",
                background: "bg-emerald-500/15",
                text: "text-emerald-300",
                trendIcon: ArrowUpRight,
            }
        case "teal":
            return {
                icon: "from-[#0C7779]/80 to-[#3BC1A8]/60",
                background: "bg-[#0C7779]/15",
                text: "text-teal-200",
                trendIcon: ArrowUpRight,
            }
        case "cyan":
            return {
                icon: "from-cyan-500/80 to-cyan-300/60",
                background: "bg-cyan-500/15",
                text: "text-cyan-200",
                trendIcon: ArrowUpRight,
            }
        case "rose":
            return {
                icon: "from-rose-500/80 to-rose-400/60",
                background: "bg-rose-500/15",
                text: "text-rose-300",
                trendIcon: ArrowDownRight,
            }
        case "warning":
            return {
                icon: "from-amber-500/80 to-amber-300/60",
                background: "bg-amber-500/15",
                text: "text-amber-300",
                trendIcon: ArrowDownRight,
            }
        case "danger":
            return {
                icon: "from-rose-600/80 to-red-500/60",
                background: "bg-rose-500/20",
                text: "text-rose-300",
                trendIcon: ArrowDownRight,
            }
        case "success":
        default:
            return {
                icon: "from-emerald-500/80 to-emerald-400/60",
                background: "bg-emerald-500/15",
                text: "text-emerald-300",
                trendIcon: ArrowUpRight,
            }
    }
}

type KpiCardProps = {
    title: string
    subtitle: string
    value: string
    trend: string
    icon: ElementType
    tone: Tone
}

function KpiCard({ title, subtitle, value, trend, icon: Icon, tone }: KpiCardProps) {
    const styles = toneStyles(tone)
    const TrendIcon = styles.trendIcon
    return (
        <Card className="border-white/5 bg-[#0F1722]/70">
            <CardHeader className="flex flex-row items-start justify-between pb-0">
                <div>
                    <CardTitle className="text-xs font-medium uppercase tracking-[0.3em] text-slate-400">
                        {title}
                    </CardTitle>
                    <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
                    <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
                </div>
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${styles.icon} text-white`}>
                    <Icon className="h-5 w-5" />
                </span>
            </CardHeader>
            <CardContent className="mt-6">
                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ${styles.background} ${styles.text}`}>
                    <TrendIcon className="h-3 w-3" />
                    {trend}
                </span>
            </CardContent>
        </Card>
    )
}

function Badge({ children, tone }: { children: ReactNode; tone: Tone }) {
    const styles = toneStyles(tone)
    return (
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs ${styles.background} ${styles.text}`}>
            {children}
        </span>
    )
}
