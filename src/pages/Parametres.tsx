import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'

interface Settings {
  id: number
  nom_etablissement: string
  devise: string
  taux_service: number
  methodes_paiement: string[]
}

interface ParametresProps {
  onBack: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
}

export default function Parametres({
  onBack,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
}: ParametresProps) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const fetchSettings = async () => {
    const { data } = await supabase.from('settings').select('*').eq('id', 1).single()
    if (data) setSettings(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleChange = (field: keyof Settings, value: any) => {
    if (!settings) return
    setSettings({ ...settings, [field]: value })
    setSaved(false)
  }

  const togglePaymentMethod = (method: string) => {
    if (!settings) return
    const current = settings.methodes_paiement || []
    const next = current.includes(method)
      ? current.filter((m) => m !== method)
      : [...current, method]
    handleChange('methodes_paiement', next)
  }

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    await supabase
      .from('settings')
      .update({
        nom_etablissement: settings.nom_etablissement,
        devise: settings.devise,
        taux_service: settings.taux_service,
        methodes_paiement: settings.methodes_paiement,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  if (loading || !settings) {
    return (
      <Layout
        active="parametres"
        onGoHome={onBack}
        onOpenRecap={onOpenRecap}
        onOpenPerformances={onOpenPerformances}
        onOpenBackOffice={onOpenBackOffice}
        onOpenHistorique={onOpenHistorique}
        onOpenParametres={() => {}}
      >
        <div className="max-w-xl flex flex-col gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      </Layout>
    )
  }

  return (
    <Layout
      active="parametres"
      onGoHome={onBack}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={onOpenPerformances}
      onOpenBackOffice={onOpenBackOffice}
      onOpenHistorique={onOpenHistorique}
      onOpenParametres={() => {}}
    >
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="btn-interactive w-9 h-9 rounded-full card-surface flex items-center justify-center text-gray-500 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-300"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Paramètres</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Variables globales de l'application
          </p>
        </div>
      </div>

      <div className="max-w-xl flex flex-col gap-4">
        <div className="animate-fade-in card-surface p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-600 opacity-70" />
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18M5 21V7l8-4 8 4v14M9 21v-6h6v6" />
            </svg>
            Nom de l'établissement
          </label>
          <input
            type="text"
            value={settings.nom_etablissement}
            onChange={(e) => handleChange('nom_etablissement', e.target.value)}
            className="mt-2 w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-shadow"
          />
        </div>

        <div className="animate-fade-in card-surface p-5 relative overflow-hidden" style={{ animationDelay: '40ms' }}>
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-600 opacity-70" />
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5M12 17h.01" />
            </svg>
            Devise
          </label>
          <input
            type="text"
            value={settings.devise}
            onChange={(e) => handleChange('devise', e.target.value)}
            className="mt-2 w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-shadow"
          />
        </div>

        <div className="animate-fade-in card-surface p-5 relative overflow-hidden" style={{ animationDelay: '80ms' }}>
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-sky-500 to-blue-600 opacity-70" />
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3v18h18" />
              <path d="M7 15l4-4 3 3 5-6" />
            </svg>
            Taux de service (%)
          </label>
          <input
            type="number"
            value={settings.taux_service}
            onChange={(e) => handleChange('taux_service', Number(e.target.value))}
            className="mt-2 w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-shadow"
          />
        </div>

        <div className="animate-fade-in card-surface p-5 relative overflow-hidden" style={{ animationDelay: '120ms' }}>
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-rose-600 opacity-70" />
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2" />
            </svg>
            Méthodes de paiement actives
          </label>
          <div className="flex gap-2 mt-3">
            {['espece', 'wave'].map((method) => {
              const active = settings.methodes_paiement?.includes(method)
              return (
                <button
                  key={method}
                  onClick={() => togglePaymentMethod(method)}
                  className={`btn-interactive px-4 py-2 rounded-lg text-sm font-medium ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30'
                      : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/20'
                  }`}
                >
                  {method === 'espece' ? 'Espèce' : 'Wave'}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 mt-1">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-interactive bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl text-sm shadow-sm shadow-violet-500/30"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          {saved && (
            <span className="animate-fade-in flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Enregistré
            </span>
          )}
        </div>
      </div>
    </Layout>
  )
}