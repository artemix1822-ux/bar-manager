import { useEffect, useState } from 'react'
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
}

const avatarColors = [
  'from-violet-500 to-indigo-500',
  'from-rose-400 to-orange-400',
  'from-emerald-400 to-teal-500',
  'from-sky-400 to-blue-500',
  'from-amber-400 to-pink-500',
]

function StatCard({ label, value, suffix = '' }: { label: string; value: number; suffix?: string }) {
  const animated = useCountUp(value)
  return (
    <div className="animate-fade-in bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-100 dark:border-white/10 rounded-2xl p-4">
      <p className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 tabular-nums">
        {animated}
        {suffix}
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">{label}</p>
    </div>
  )
}

export default function Dashboard({
  onSelectServer,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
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
  const donutColors = totalJour > 0 ? ['#7c3aed', '#f59e0b'] : ['#e5e7eb']

  return (
    <Layout
      active="serveurs"
      onGoHome={() => {}}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={onOpenPerformances}
      onOpenBackOffice={onOpenBackOffice}
      onOpenHistorique={onOpenHistorique}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 tracking-tight">Dashboard</h1>
        <span className="flex items-center gap-2 text-xs font-medium text-violet-600 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/10 px-3 py-1.5 rounded-full capitalize">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {today}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <StatCard label="Serveurs actifs" value={servers.length} />
        <StatCard label="Ventes aujourd'hui" value={nbVentesJour} />
        <StatCard label="Total Espèce" value={totalEspece} suffix=" F" />
        <StatCard label="Total Wave" value={totalWave} suffix=" F" />
        <StatCard label="Retours signalés" value={nbRetours} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-100 dark:border-white/10 rounded-2xl p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm">Ventes (7 derniers jours)</p>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" /> Espèce
              </span>
              <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Wave
              </span>
            </div>
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekData}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => `${value} FCFA`} />
                <Line type="monotone" dataKey="espece" stroke="#7c3aed" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="wave" stroke="#f59e0b" strokeWidth={2} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-100 dark:border-white/10 rounded-2xl p-5 animate-fade-in flex flex-col items-center">
          <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm mb-2 self-start">Paiements du jour</p>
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
                >
                  {donutData.map((_, i) => (
                    <Cell key={i} fill={donutColors[i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} FCFA`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{totalJour} F</p>
            </div>
          </div>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
              <span className="w-2 h-2 rounded-full bg-violet-600 inline-block" /> Espèce
            </span>
            <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Wave
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-100 dark:border-white/10 rounded-2xl p-5 animate-fade-in">
          <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm mb-3">Plus vendus aujourd'hui</p>
          {topProducts.length === 0 ? (
            <p className="text-xs text-gray-400">Aucune vente pour l'instant.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300 text-xs flex items-center justify-center font-bold">
                      {i + 1}
                    </span>
                    <span className="text-gray-600 dark:text-gray-300">{p.name}</span>
                  </div>
                  <span className="text-xs bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full">
                    {p.count}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-100 dark:border-white/10 rounded-2xl p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm">Serveurs en service</p>
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="text-xs text-violet-600 dark:text-violet-300 font-semibold hover:text-violet-700"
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
              <button type="submit" className="bg-violet-600 text-white text-xs font-semibold px-3 rounded-lg">
                OK
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-gray-400 px-2">
                Annuler
              </button>
            </form>
          )}

          {loading ? (
            <p className="text-xs text-gray-400">Chargement...</p>
          ) : servers.length === 0 ? (
            <p className="text-xs text-gray-400">Aucun serveur pour l'instant.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {servers.map((server, index) => (
                <button
                  key={server.id}
                  onClick={() => onSelectServer(server)}
                  className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-xl px-3 py-2.5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 text-left"
                >
                  <span
                    className={`w-8 h-8 shrink-0 rounded-full bg-gradient-to-br ${
                      avatarColors[index % avatarColors.length]
                    } flex items-center justify-center text-white font-bold text-xs`}
                  >
                    {server.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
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