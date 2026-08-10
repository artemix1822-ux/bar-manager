import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { getInitialTheme, applyTheme } from '../lib/theme'

interface SidebarProps {
  active: 'serveurs' | 'historique' | 'performances' | 'backoffice' | 'recap'
  onGoHome: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
}

export default function Sidebar({
  active,
  onGoHome,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
}: SidebarProps) {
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
    { key: 'serveurs', label: 'Serveurs', icon: '🍹', onClick: onGoHome },
    { key: 'recap', label: 'Récapitulatif', icon: '📊', onClick: onOpenRecap },
    { key: 'performances', label: 'Performances', icon: '🏆', onClick: onOpenPerformances },
    { key: 'historique', label: 'Historique', icon: '🗓️', onClick: onOpenHistorique },
    { key: 'backoffice', label: 'Back-office', icon: '⚙️', onClick: onOpenBackOffice },
  ] as const

  return (
    <aside className="w-56 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col justify-between min-h-screen p-4 transition-colors">
      <div>
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 flex items-center justify-center text-white font-bold">
            B
          </div>
          <span className="font-bold text-gray-800 dark:text-gray-100">Bar Manager</span>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={item.onClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active === item.key
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-200 dark:shadow-none'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-2">
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === 'light' ? '🌙 Mode sombre' : '☀️ Mode clair'}
        </button>
        <button
          onClick={handleLogout}
          className="px-3 py-2 text-sm text-gray-400 hover:text-red-500 transition-colors"
        >
          Déconnexion
        </button>
      </div>
    </aside>
  )
}