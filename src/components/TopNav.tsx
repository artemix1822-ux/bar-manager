import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { getInitialTheme, applyTheme } from '../lib/theme'

interface TopNavProps {
  active: 'serveurs' | 'historique' | 'performances' | 'backoffice' | 'recap'
  onGoHome: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
}

export default function TopNav({
  active,
  onGoHome,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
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
  ] as const

  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white font-bold text-sm">
          B
        </div>
        <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm hidden sm:block">
          Bar Manager
        </span>
      </div>

      <nav className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-full p-1">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={item.onClick}
            className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-150 ${
              active === item.key
                ? 'bg-white dark:bg-gray-900 text-violet-600 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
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
          className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950 transition-colors"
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