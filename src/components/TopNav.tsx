import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { getInitialTheme, applyTheme } from '../lib/theme'

interface TopNavProps {
  active: 'serveurs' | 'historique' | 'performances' | 'backoffice' | 'recap' | 'parametres'
  onGoHome: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  onOpenParametres: () => void
}

export default function TopNav({
  active,
  onGoHome,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
  onOpenParametres,
}: TopNavProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const initial = getInitialTheme()
    setTheme(initial)
    applyTheme(initial)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    applyTheme(next)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  const navItems = [
    { key: 'serveurs', label: 'Serveurs', onClick: onGoHome },
    { key: 'recap', label: 'Récapitulatif', onClick: onOpenRecap },
    { key: 'performances', label: 'Performances', onClick: onOpenPerformances },
    { key: 'historique', label: 'Historique', onClick: onOpenHistorique },
    { key: 'backoffice', label: 'Back-office', onClick: onOpenBackOffice },
    { key: 'parametres', label: 'Paramètres', onClick: onOpenParametres },
  ] as const

  return (
    <div className="relative flex items-center justify-between px-6 py-3.5 bg-gradient-to-r from-[#170a2e] via-[#2f1360] to-[#1c0f3a] border-b border-violet-400/20">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-400/70 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/25 to-transparent" />

      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 via-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-violet-500/40 ring-1 ring-violet-300/30 btn-interactive">
          B
        </div>
        <span className="font-semibold text-gray-100 text-sm hidden sm:block tracking-tight">
          Bar Manager
        </span>
      </div>

      <nav className="flex items-center gap-1 bg-white/5 rounded-full p-1 overflow-x-auto max-w-full border border-violet-400/15">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={item.onClick}
            className={`btn-interactive px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap ${
              active === item.key
                ? 'bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30'
                : 'text-gray-300 hover:text-white hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="btn-interactive w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-300 hover:bg-white/10 hover:text-violet-300"
          title="Changer le thème"
        >
          {theme === 'light' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          )}
        </button>
        <button
          onClick={handleLogout}
          className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-300 hover:bg-red-500/20 hover:text-red-300 transition-colors"
          title="Déconnexion"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </div>
  )
}