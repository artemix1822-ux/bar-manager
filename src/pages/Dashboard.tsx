import { useEffect, useState, type ReactElement } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'
import { useCountUp } from '../lib/useCountUp'
import { LineChart, Line, XAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts'

interface Server {
  id: string
  name: string
  active: boolean
}

interface DashboardProps {
  onSelectServer: (server: Server) => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  onOpenParametres: () => void
}

const avatarColors = [
  'from-violet-500 to-indigo-500',
  'from-fuchsia-500 to-violet-600',
  'from-emerald-400 to-teal-500',
  'from-sky-400 to-blue-500',
  'from-violet-400 to-purple-600',
]

const statIcons: Record<string, ReactElement> = {
  serveurs: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  ventes: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3v18h18" />
      <path d="M18.7 8 12 14.7l-3.5-3.5L2 17.7" />
    </svg>
  ),
  espece: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  wave: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" />
    </svg>
  ),
  retours: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 3v5h5" />
    </svg>
  ),
}

function StatCard({
  icon,
  label,
  value,
  suffix = '',
  accent = 'from-violet-500 to-fuchsia-600',
  delay = 0,
}: {
  icon: ReactElement
  label: string
  value: number
  suffix?: string
  accent?: string
  delay?: number
}) {
  const animated = useCountUp(value)
  return (
    <div
      className="animate-fade-in card-surface p-4 relative overflow-hidden group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent} opacity-70`} />
      <div
        className={`w-8 h-8 rounded-lg bg-gradient-to-br ${accent} flex items-center justify-center text-white mb-2.5 shadow-sm transition-transform duration-200 group-hover:scale-110`}
      >
        {icon}
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 tabular-nums leading-none">
        {animated}
        {suffix}
      </p>
      <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mt-1.5">{label}</p>
    </div>
  )
}

export default function Dashboard({
  onSelectServer,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
  onOpenParametres,
}: DashboardProps) {
  const [servers, setServers] = useState<Server[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  const [totalEspece, setTotalEspece] = useState(0)
  const [totalWave, setTotalWave] = useState(0)
  const [nbVentesJour, setNbVentesJour] = useState(0)
  const [nbRetours, setNbRetours] = useState(0)
  const [weekData, setWeekData] = useState<{ label: string; espece: number; wave: number }[]>([])
  const [topProducts, setTopProducts] = useState<{ name: string; count: number }[]>([])

  const fetchServers = async () => {
    const { data, error } = await supabase.from('servers').select('*').eq('active', true).order('name')
    if (!error && data) setServers(data)
  }

  const fetchStats = async () => {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)

    const { data: todaySales } = await supabase
      .from('sales')
      .select('price, payment_method, returned, products(name)')
      .gte('created_at', startOfDay.toISOString())

    if (todaySales) {
      const espece = todaySales
        .filter((s) => s.payment_method === 'espece')
        .reduce((sum, s) => sum + Number(s.price), 0)
      const wave = todaySales
        .filter((s) => s.payment_method === 'wave')
        .reduce((sum, s) => sum + Number(s.price), 0)
      setTotalEspece(espece)
      setTotalWave(wave)
      setNbVentesJour(todaySales.length)
      setNbRetours(todaySales.filter((s) => s.returned).length)

      const productCounts: Record<string, number> = {}
      todaySales.forEach((s: any) => {
        const name = s.products?.name || 'Inconnu'
        productCounts[name] = (productCounts[name] || 0) + 1
      })
      const sortedProducts = Object.entries(productCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
      setTopProducts(sortedProducts)
    }

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const { data: weekSales } = await supabase
      .from('sales')
      .select('price, payment_method, created_at')
      .gte('created_at', sevenDaysAgo.toISOString())

    if (weekSales) {
      const days: { label: string; espece: number; wave: number }[] = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const dayStart = new Date(d)
        dayStart.setHours(0, 0, 0, 0)
        const dayEnd = new Date(d)
        dayEnd.setHours(23, 59, 59, 999)

        const daySales = weekSales.filter((s) => {
          const t = new Date(s.created_at).getTime()
          return t >= dayStart.getTime() && t <= dayEnd.getTime()
        })
        const espece = daySales
          .filter((s) => s.payment_method === 'espece')
          .reduce((sum, s) => sum + Number(s.price), 0)
        const wave = daySales
          .filter((s) => s.payment_method === 'wave')
          .reduce((sum, s) => sum + Number(s.price), 0)

        days.push({ label: dayStart.toLocaleDateString('fr-FR', { weekday: 'short' }), espece, wave })
      }
      setWeekData(days)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchServers()
    fetchStats()

    // Rafraîchissement automatique en arrière-plan toutes les 20 secondes,
    // pour que les totaux bougent en direct sans avoir à recharger la page.
    const interval = setInterval(() => {
      fetchServers()
      fetchStats()
    }, 20000)

    return () => clearInterval(interval)
  }, [])

  const handleAddServer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const { error } = await supabase.from('servers').insert({ name: newName.trim() })
    if (!error) {
      setNewName('')
      setShowAddForm(false)
      fetchServers()
    }
  }

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const totalJour = totalEspece + totalWave
  const donutData =
    totalJour > 0
      ? [
          { name: 'Espèce', value: totalEspece },
          { name: 'Wave', value: totalWave },
        ]
      : [{ name: 'Aucune vente', value: 1 }]
  const donutColors = totalJour > 0 ? ['#7c3aed', '#d946ef'] : ['#e5e7eb']

  return (
    <Layout
      active="serveurs"
      onGoHome={() => {}}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={onOpenPerformances}
      onOpenBackOffice={onOpenBackOffice}
      onOpenHistorique={onOpenHistorique}
      onOpenParametres={onOpenParametres}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Dashboard</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Vue d'ensemble de l'activité en direct</p>
        </div>
        <span className="flex items-center gap-2 text-xs font-medium text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/10 px-3 py-1.5 rounded-full capitalize border border-violet-200/50 dark:border-violet-400/10">
          <span className="relative flex w-1.5 h-1.5">
            <span className="animate-soft-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          {today}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <StatCard
          icon={statIcons.serveurs}
          label="Serveurs actifs"
          value={servers.length}
          accent="from-violet-500 to-indigo-600"
          delay={0}
        />
        <StatCard
          icon={statIcons.ventes}
          label="Ventes aujourd'hui"
          value={nbVentesJour}
          accent="from-fuchsia-500 to-violet-600"
          delay={40}
        />
        <StatCard
          icon={statIcons.espece}
          label="Total Espèce"
          value={totalEspece}
          suffix=" F"
          accent="from-emerald-500 to-teal-600"
          delay={80}
        />
        <StatCard
          icon={statIcons.wave}
          label="Total Wave"
          value={totalWave}
          suffix=" F"
          accent="from-sky-500 to-blue-600"
          delay={120}
        />
        <StatCard
          icon={statIcons.retours}
          label="Retours signalés"
          value={nbRetours}
          accent="from-orange-500 to-rose-600"
          delay={160}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 card-surface p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Ventes (7 derniers jours)</p>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" /> Espèce
              </span>
              <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                <span className="w-2 h-2 rounded-full bg-fuchsia-500 inline-block" /> Wave
              </span>
            </div>
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekData}>
                <defs>
                  <linearGradient id="especeLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#4c1d95" />
                  </linearGradient>
                  <linearGradient id="waveLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#d946ef" />
                    <stop offset="100%" stopColor="#a21caf" />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => `${value} FCFA`} />
                <Line
                  type="monotone"
                  dataKey="espece"
                  stroke="url(#especeLine)"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: '#7c3aed' }}
                  activeDot={{ r: 5 }}
                  animationDuration={700}
                />
                <Line
                  type="monotone"
                  dataKey="wave"
                  stroke="url(#waveLine)"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: '#d946ef' }}
                  activeDot={{ r: 5 }}
                  animationDuration={700}
                  animationBegin={150}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 animate-fade-in flex flex-col items-center">
          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-2 self-start">Paiements du jour</p>
          <div style={{ width: '100%', height: 140 }} className="relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={4}
                  cornerRadius={6}
                  stroke="none"
                  animationDuration={700}
                >
                  {donutData.map((_, i) => (
                    <Cell key={i} fill={donutColors[i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} FCFA`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100 tabular-nums">{totalJour} F</p>
            </div>
          </div>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
              <span className="w-2 h-2 rounded-full bg-violet-600 inline-block" /> Espèce
            </span>
            <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
              <span className="w-2 h-2 rounded-full bg-fuchsia-500 inline-block" /> Wave
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-surface p-5 animate-fade-in">
          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Plus vendus aujourd'hui</p>
          {topProducts.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">Aucune vente pour l'instant.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {topProducts.map((p, i) => (
                <div
                  key={p.name}
                  className="animate-fade-in flex items-center justify-between text-sm"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white text-xs flex items-center justify-center font-bold shadow-sm">
                      {i + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{p.name}</span>
                  </div>
                  <span className="text-xs bg-violet-100 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 font-semibold px-2 py-0.5 rounded-full">
                    {p.count}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 card-surface p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Serveurs en service</p>
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-interactive text-xs text-violet-700 dark:text-violet-300 font-semibold hover:text-violet-800"
              >
                + Ajouter
              </button>
            )}
          </div>

          {showAddForm && (
            <form onSubmit={handleAddServer} className="flex gap-2 mb-3">
              <input
                type="text"
                autoFocus
                placeholder="Nom du serveur"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <button type="submit" className="btn-interactive bg-violet-600 text-white text-xs font-semibold px-3 rounded-lg">
                OK
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-gray-500 px-2">
                Annuler
              </button>
            </form>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[0, 1].map((i) => (
                <div key={i} className="h-12 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          ) : servers.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">Aucun serveur pour l'instant.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {servers.map((server, index) => (
                <button
                  key={server.id}
                  onClick={() => onSelectServer(server)}
                  className="animate-fade-in btn-interactive flex items-center gap-3 bg-white dark:bg-gray-800 rounded-xl px-3 py-2.5 hover:shadow-lg hover:shadow-violet-500/10 hover:-translate-y-0.5 text-left border border-gray-100 dark:border-white/5 hover:border-violet-200 dark:hover:border-violet-400/30"
                  style={{ animationDelay: `${index * 35}ms` }}
                >
                  <span
                    className={`w-8 h-8 shrink-0 rounded-full bg-gradient-to-br ${
                      avatarColors[index % avatarColors.length]
                    } flex items-center justify-center text-white font-bold text-xs shadow-sm`}
                  >
                    {server.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                    {server.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}