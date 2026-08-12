import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'
import { useCountUp } from '../lib/useCountUp'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Dot } from 'recharts'

interface ServerPerf {
  id: string
  name: string
  total: number
  totalEspece: number
  totalWave: number
  nbVentes: number
  trendPercent: number | null
  isAnomaly: boolean
}

type Period = 'jour' | 'semaine' | 'mois'

interface PerformancesProps {
  onBack: () => void
  onOpenRecap: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  onOpenParametres: () => void
}

const rankStyles = [
  'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30',
  'bg-gradient-to-br from-gray-300 to-gray-400 text-white',
  'bg-gradient-to-br from-orange-300 to-orange-500 text-white',
]

const pointColors = ['#7c3aed', '#d946ef', '#10b981', '#0ea5e9', '#ec4899', '#f59e0b']

function StatCard({
  label,
  value,
  suffix = '',
  accent = 'from-violet-500 to-fuchsia-600',
  delay = 0,
}: {
  label: string
  value: number
  suffix?: string
  accent?: string
  delay?: number
}) {
  const animated = useCountUp(value)
  return (
    <div className="animate-fade-in card-surface p-4 relative overflow-hidden" style={{ animationDelay: `${delay}ms` }}>
      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent} opacity-70`} />
      <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 tabular-nums">
        {animated}
        {suffix}
      </p>
      <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mt-0.5">{label}</p>
    </div>
  )
}

export default function Performances({
  onBack,
  onOpenRecap,
  onOpenBackOffice,
  onOpenHistorique,
  onOpenParametres,
}: PerformancesProps) {
  const [period, setPeriod] = useState<Period>('jour')
  const [perfs, setPerfs] = useState<ServerPerf[]>([])
  const [grandTotal, setGrandTotal] = useState(0)
  const [grandTrend, setGrandTrend] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const getRangeStart = (p: Period, offsetPeriods = 0) => {
    const now = new Date()
    if (p === 'jour') {
      now.setDate(now.getDate() - offsetPeriods)
      now.setHours(0, 0, 0, 0)
    } else if (p === 'semaine') {
      const day = now.getDay()
      const diff = day === 0 ? 6 : day - 1
      now.setDate(now.getDate() - diff - offsetPeriods * 7)
      now.setHours(0, 0, 0, 0)
    } else {
      now.setMonth(now.getMonth() - offsetPeriods, 1)
      now.setHours(0, 0, 0, 0)
    }
    return now
  }

  const sumByServer = (sales: any[], serverId: string) =>
    sales.filter((s) => s.server_id === serverId).reduce((sum, s) => sum + Number(s.price), 0)

  const fetchPerfs = async () => {
    const { data: servers } = await supabase
      .from('servers')
      .select('id, name')
      .eq('active', true)
      .order('name')

    if (!servers) {
      setLoading(false)
      return
    }

    const currentStart = getRangeStart(period, 0)
    const { data: currentSales } = await supabase
      .from('sales')
      .select('server_id, price, payment_method')
      .gte('created_at', currentStart.toISOString())

    const prevStart = getRangeStart(period, 1)
    const prevEnd = currentStart
    const { data: prevSales } = await supabase
      .from('sales')
      .select('server_id, price')
      .gte('created_at', prevStart.toISOString())
      .lt('created_at', prevEnd.toISOString())

    let last7Sales: any[] = []
    if (period === 'jour') {
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      sevenDaysAgo.setHours(0, 0, 0, 0)
      const todayStart = getRangeStart('jour', 0)
      const { data } = await supabase
        .from('sales')
        .select('server_id, price')
        .gte('created_at', sevenDaysAgo.toISOString())
        .lt('created_at', todayStart.toISOString())
      last7Sales = data || []
    }

    const result: ServerPerf[] = servers.map((server) => {
      const serverSales = (currentSales || []).filter((s) => s.server_id === server.id)
      const totalEspece = serverSales
        .filter((s) => s.payment_method === 'espece')
        .reduce((sum, s) => sum + Number(s.price), 0)
      const totalWave = serverSales
        .filter((s) => s.payment_method === 'wave')
        .reduce((sum, s) => sum + Number(s.price), 0)
      const total = totalEspece + totalWave

      const prevTotal = sumByServer(prevSales || [], server.id)
      const trendPercent =
        prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : null

      let isAnomaly = false
      if (period === 'jour') {
        const serverLast7 = sumByServer(last7Sales, server.id)
        const dailyAverage = serverLast7 / 7
        if (dailyAverage >= 1000 && total > 0 && total < dailyAverage * 0.4) {
          isAnomaly = true
        }
      }

      return {
        id: server.id,
        name: server.name,
        total,
        totalEspece,
        totalWave,
        nbVentes: serverSales.length,
        trendPercent,
        isAnomaly,
      }
    })

    result.sort((a, b) => b.total - a.total)
    setPerfs(result)

    const gTotal = result.reduce((sum, r) => sum + r.total, 0)
    const gPrevTotal = (prevSales || []).reduce((sum, s) => sum + Number(s.price), 0)
    setGrandTotal(gTotal)
    setGrandTrend(gPrevTotal > 0 ? Math.round(((gTotal - gPrevTotal) / gPrevTotal) * 100) : null)

    setLoading(false)
  }

  useEffect(() => {
    setLoading(true)
    fetchPerfs()

    // Rafraîchissement automatique en direct, toutes les 20 secondes
    const interval = setInterval(fetchPerfs, 20000)
    return () => clearInterval(interval)
  }, [period])

  const chartData = perfs.map((p) => ({ name: p.name, total: p.total }))
  const maxTotal = Math.max(...perfs.map((p) => p.total), 1)

  const periodLabel =
    period === 'jour' ? 'hier' : period === 'semaine' ? 'la semaine dernière' : 'le mois dernier'

  const TrendBadge = ({ value }: { value: number | null }) => {
    if (value === null) return <span className="text-xs text-gray-300 dark:text-gray-600">—</span>
    const isUp = value >= 0
    return (
      <span className={`inline-flex items-center gap-0.5 text-xs font-semibold ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={isUp ? '' : 'rotate-180'}>
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
        {isUp ? '+' : ''}{value}%
      </span>
    )
  }

  const ColoredDot = (props: any) => {
    const { cx, cy, index } = props
    return <Dot cx={cx} cy={cy} r={5} fill={pointColors[index % pointColors.length]} stroke="white" strokeWidth={2} />
  }

  return (
    <Layout
      active="performances"
      onGoHome={onBack}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={() => {}}
      onOpenBackOffice={onOpenBackOffice}
      onOpenHistorique={onOpenHistorique}
      onOpenParametres={onOpenParametres}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="btn-interactive w-9 h-9 rounded-full card-surface flex items-center justify-center text-gray-500 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-300"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Performances</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Classement et tendances par serveur</p>
          </div>
        </div>

        <div className="flex gap-1 bg-violet-100/60 dark:bg-white/5 rounded-full p-1 border border-violet-200/40 dark:border-white/10">
          {(['jour', 'semaine', 'mois'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`btn-interactive px-3 py-1.5 rounded-full text-xs font-medium ${
                period === p
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30'
                  : 'text-gray-500 dark:text-gray-400 hover:text-violet-700 dark:hover:text-violet-300'
              }`}
            >
              {p === 'jour' ? "Aujourd'hui" : p === 'semaine' ? 'Cette semaine' : 'Ce mois'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
          <div className="h-56 rounded-2xl skeleton-shimmer" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
            <StatCard label="Total général" value={grandTotal} suffix=" F" accent="from-violet-500 to-indigo-600" delay={0} />
            <div className="animate-fade-in card-surface p-4 relative overflow-hidden" style={{ animationDelay: '40ms' }}>
              <div
                className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r opacity-70 ${
                  grandTrend !== null && grandTrend < 0 ? 'from-red-500 to-rose-600' : 'from-emerald-500 to-teal-600'
                }`}
              />
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                {grandTrend !== null ? `${grandTrend > 0 ? '+' : ''}${grandTrend}%` : '—'}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mt-0.5">vs {periodLabel}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <StatCard label="Serveurs classés" value={perfs.length} accent="from-sky-500 to-blue-600" delay={80} />
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="card-surface p-5 mb-6 animate-fade-in" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="perfGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value) => `${value} FCFA`} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    fill="url(#perfGradient)"
                    dot={<ColoredDot />}
                    activeDot={{ r: 7 }}
                    animationDuration={700}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Classement</p>
          <div className="flex flex-col gap-2">
            {perfs.length === 0 && (
              <p className="text-gray-400 text-sm text-center p-6 card-surface">
                Aucune donnée pour cette période.
              </p>
            )}
            {perfs.map((p, index) => (
              <div
                key={p.id}
                className="card-surface p-4 animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                        rankStyles[index] || 'bg-gray-200 dark:bg-white/10 text-gray-500 dark:text-gray-300'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2">
                        {p.name}
                        {p.isAnomaly && (
                          <span className="text-[10px] font-medium text-orange-700 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-300 px-2 py-0.5 rounded-full">
                            Ventes basses
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{p.nbVentes} vente(s)</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-gray-100 text-sm">{p.total} FCFA</p>
                    <TrendBadge value={p.trendPercent} />
                  </div>
                </div>
                <div className="w-full h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${(p.total / maxTotal) * 100}%`,
                      backgroundColor: pointColors[index % pointColors.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Layout>
  )
}