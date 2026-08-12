import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'
import AnimatedNumber from '../components/AnimatedNumber'

interface ServerRecap {
  id: string
  name: string
  totalEspece: number
  totalWave: number
  nbVentes: number
}

interface RecapProps {
  onBack: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  onOpenParametres: () => void
}

const rankStyles = [
  'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30',
  'bg-gradient-to-br from-gray-300 to-gray-400 text-white',
  'bg-gradient-to-br from-orange-300 to-orange-500 text-white',
]

export default function Recap({
  onBack,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
  onOpenParametres,
}: RecapProps) {
  const [recaps, setRecaps] = useState<ServerRecap[]>([])
  const [loading, setLoading] = useState(true)

  const fetchRecap = async () => {
    const { data: servers } = await supabase
      .from('servers')
      .select('id, name')
      .eq('active', true)
      .order('name')

    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)

    const { data: sales } = await supabase
      .from('sales')
      .select('server_id, price, payment_method')
      .gte('created_at', startOfDay.toISOString())

    if (servers) {
      const result: ServerRecap[] = servers.map((server) => {
        const serverSales = sales?.filter((s) => s.server_id === server.id) || []
        const totalEspece = serverSales
          .filter((s) => s.payment_method === 'espece')
          .reduce((sum, s) => sum + Number(s.price), 0)
        const totalWave = serverSales
          .filter((s) => s.payment_method === 'wave')
          .reduce((sum, s) => sum + Number(s.price), 0)

        return {
          id: server.id,
          name: server.name,
          totalEspece,
          totalWave,
          nbVentes: serverSales.length,
        }
      })
      result.sort((a, b) => b.totalEspece + b.totalWave - (a.totalEspece + a.totalWave))
      setRecaps(result)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchRecap()

    // Rafraîchissement automatique en direct, toutes les 20 secondes
    const interval = setInterval(fetchRecap, 20000)
    return () => clearInterval(interval)
  }, [])

  const grandTotalEspece = recaps.reduce((sum, r) => sum + r.totalEspece, 0)
  const grandTotalWave = recaps.reduce((sum, r) => sum + r.totalWave, 0)
  const grandTotal = grandTotalEspece + grandTotalWave
  const meilleurServeur = recaps[0]

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <Layout
      active="recap"
      onGoHome={onBack}
      onOpenRecap={() => {}}
      onOpenPerformances={onOpenPerformances}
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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              Récapitulatif du jour
            </h1>
            {!loading && meilleurServeur && meilleurServeur.nbVentes > 0 && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                <span className="text-violet-600 dark:text-violet-400 font-semibold">{meilleurServeur.name}</span> mène le classement aujourd'hui
              </p>
            )}
          </div>
        </div>
        <span className="flex items-center gap-2 text-xs font-medium text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/10 px-3 py-1.5 rounded-full capitalize border border-violet-200/50 dark:border-violet-400/10">
          <span className="relative flex w-1.5 h-1.5">
            <span className="animate-soft-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          {today}
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-20 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="animate-fade-in card-surface p-5 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-600 opacity-70" />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total du jour</p>
              <AnimatedNumber
                value={grandTotal}
                suffix=" F"
                className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1 block"
              />
            </div>
            <div className="animate-fade-in card-surface p-5 text-center relative overflow-hidden" style={{ animationDelay: '40ms' }}>
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-600 opacity-70" />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Espèce (à reverser)</p>
              <AnimatedNumber
                value={grandTotalEspece}
                suffix=" F"
                className="text-2xl sm:text-3xl font-bold text-emerald-600 mt-1 block"
              />
            </div>
            <div className="animate-fade-in card-surface p-5 text-center relative overflow-hidden" style={{ animationDelay: '80ms' }}>
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-sky-500 to-blue-600 opacity-70" />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Wave</p>
              <AnimatedNumber
                value={grandTotalWave}
                suffix=" F"
                className="text-2xl sm:text-3xl font-bold text-blue-600 mt-1 block"
              />
            </div>
          </div>

          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Par serveur</p>
          <div className="flex flex-col gap-2">
            {recaps.length === 0 && (
              <p className="text-gray-400 text-sm text-center p-6 card-surface">
                Aucun serveur pour l'instant.
              </p>
            )}
            {recaps.map((r, index) => {
              const total = r.totalEspece + r.totalWave
              const especePct = total > 0 ? (r.totalEspece / total) * 100 : 0
              return (
                <div
                  key={r.id}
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
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{r.name}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{r.nbVentes} vente(s)</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-600 text-sm">{r.totalEspece} F</p>
                      <p className="text-xs text-blue-600">{r.totalWave} F (Wave)</p>
                    </div>
                  </div>
                  {total > 0 && (
                    <div className="w-full h-1.5 bg-blue-100 dark:bg-blue-500/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${especePct}%` }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </Layout>
  )
}