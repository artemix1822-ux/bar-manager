import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'
import AnimatedNumber from '../components/AnimatedNumber'

interface Sale {
  id: string
  server_id: string
  price: number
  payment_method: 'espece' | 'wave'
  returned: boolean
  created_at: string
  servers: { name: string } | null
  products: { name: string } | null
}

interface ServerRecap {
  name: string
  totalEspece: number
  totalWave: number
  nbVentes: number
}

interface HistoriqueProps {
  onBack: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenParametres: () => void
}

const rankStyles = [
  'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30',
  'bg-gradient-to-br from-gray-300 to-gray-400 text-white',
  'bg-gradient-to-br from-orange-300 to-orange-500 text-white',
]

const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export default function Historique({
  onBack,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenParametres,
}: HistoriqueProps) {
  const [selectedDate, setSelectedDate] = useState(todayISO())
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)

  const fetchDay = async () => {
    const start = new Date(selectedDate + 'T00:00:00')
    const end = new Date(selectedDate + 'T23:59:59')

    const { data } = await supabase
      .from('sales')
      .select('id, server_id, price, payment_method, returned, created_at, servers(name), products(name)')
      .gte('created_at', start.toISOString())
      .lte('created_at', end.toISOString())
      .order('created_at', { ascending: false })

    if (data) setSales(data as any)
    setLoading(false)
  }

  useEffect(() => {
    setLoading(true)
    fetchDay()

    // Rafraîchissement automatique en direct, utile surtout quand la date choisie est aujourd'hui
    const interval = setInterval(fetchDay, 20000)
    return () => clearInterval(interval)
  }, [selectedDate])

  const recapByServer: ServerRecap[] = Object.values(
    sales.reduce((acc: Record<string, ServerRecap>, sale) => {
      const name = sale.servers?.name || 'Inconnu'
      if (!acc[name]) {
        acc[name] = { name, totalEspece: 0, totalWave: 0, nbVentes: 0 }
      }
      if (sale.payment_method === 'espece') acc[name].totalEspece += Number(sale.price)
      if (sale.payment_method === 'wave') acc[name].totalWave += Number(sale.price)
      acc[name].nbVentes += 1
      return acc
    }, {})
  ).sort((a, b) => b.totalEspece + b.totalWave - (a.totalEspece + a.totalWave))

  const grandTotalEspece = sales
    .filter((s) => s.payment_method === 'espece')
    .reduce((sum, s) => sum + Number(s.price), 0)
  const grandTotalWave = sales
    .filter((s) => s.payment_method === 'wave')
    .reduce((sum, s) => sum + Number(s.price), 0)
  const grandTotal = grandTotalEspece + grandTotalWave

  const isToday = selectedDate === todayISO()

  const formatDateShort = (iso: string) => {
    const d = new Date(iso + 'T00:00:00')
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  }

  const formatDateFull = (iso: string) => {
    const d = new Date(iso + 'T00:00:00')
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate + 'T00:00:00')
    d.setDate(d.getDate() + days)
    setSelectedDate(d.toISOString().slice(0, 10))
  }

  return (
    <Layout
      active="historique"
      onGoHome={onBack}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={onOpenPerformances}
      onOpenBackOffice={onOpenBackOffice}
      onOpenHistorique={() => {}}
      onOpenParametres={onOpenParametres}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Historique</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize mt-0.5">{formatDateFull(selectedDate)}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 card-surface !rounded-full p-1 animate-fade-in">
          <button
            onClick={() => shiftDate(-1)}
            className="btn-interactive w-8 h-8 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-white/10 hover:text-violet-600"
            title="Jour précédent"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <label className="relative flex items-center px-2 py-1 rounded-full hover:bg-violet-50 dark:hover:bg-white/10 transition-colors cursor-pointer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-500 mr-1.5">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 capitalize whitespace-nowrap">
              {isToday ? "Aujourd'hui" : formatDateShort(selectedDate)}
            </span>
            <input
              type="date"
              value={selectedDate}
              max={todayISO()}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </label>

          <button
            onClick={() => shiftDate(1)}
            disabled={isToday}
            className="btn-interactive w-8 h-8 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-white/10 hover:text-violet-600 disabled:opacity-30 disabled:hover:bg-transparent"
            title="Jour suivant"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="animate-fade-in card-surface p-4 border-l-4 !border-l-violet-500">
              <AnimatedNumber
                value={grandTotal}
                suffix=" F"
                className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 block"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Total du jour</p>
            </div>
            <div className="animate-fade-in card-surface p-4 border-l-4 !border-l-emerald-500" style={{ animationDelay: '40ms' }}>
              <AnimatedNumber
                value={grandTotalEspece}
                suffix=" F"
                className="text-2xl sm:text-3xl font-bold text-emerald-600 block"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Espèce</p>
            </div>
            <div className="animate-fade-in card-surface p-4 border-l-4 !border-l-blue-500" style={{ animationDelay: '80ms' }}>
              <AnimatedNumber
                value={grandTotalWave}
                suffix=" F"
                className="text-2xl sm:text-3xl font-bold text-blue-600 block"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Wave</p>
            </div>
          </div>

          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Par serveur</p>
          <div className="flex flex-col gap-2 mb-6">
            {recapByServer.length === 0 && (
              <p className="text-gray-400 text-sm text-center p-6 card-surface">
                Aucune vente ce jour-là.
              </p>
            )}
            {recapByServer.map((r, index) => (
              <div
                key={r.name}
                className="card-surface p-4 flex justify-between items-center animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                      rankStyles[index] || 'bg-gray-200 dark:bg-white/10 text-gray-500 dark:text-gray-300'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{r.name}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{r.nbVentes} vente(s)</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600 text-sm">{r.totalEspece} F</p>
                  <p className="text-xs text-blue-600">{r.totalWave} F (Wave)</p>
                </div>
              </div>
            ))}
          </div>

          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Détail des ventes</p>
          <div className="card-surface divide-y divide-gray-100 dark:divide-white/10 overflow-hidden">
            {sales.length === 0 && (
              <p className="text-gray-400 text-sm text-center p-6">Aucune vente ce jour-là.</p>
            )}
            {sales.map((sale) => (
              <div key={sale.id} className="flex justify-between items-center p-4 hover:bg-violet-50/50 dark:hover:bg-white/5 transition-colors">
                <div>
                  <p className={`text-sm font-medium ${sale.returned ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                    {sale.products?.name}{' '}
                    <span className="text-gray-400 dark:text-gray-500 font-normal">— {sale.servers?.name}</span>
                    {sale.returned && (
                      <span className="ml-2 text-xs bg-orange-100 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full no-underline inline-block">
                        Retour
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {new Date(sale.created_at).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · {sale.payment_method === 'espece' ? 'Espèce' : 'Wave'}
                  </p>
                </div>
                <p className="font-bold text-gray-900 dark:text-gray-100 text-sm">{sale.price} FCFA</p>
              </div>
            ))}
          </div>
        </>
      )}
    </Layout>
  )
}