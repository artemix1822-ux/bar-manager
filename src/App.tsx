import { useState, useEffect } from 'react'
import { supabase } from './lib/supabaseClient'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ServerSales from './pages/ServerSales'
import Recap from './pages/Recap'
import Performances from './pages/Performances'
import BackOffice from './pages/BackOffice'
import Historique from './pages/Historique'
import Parametres from './pages/Parametres'

interface Server {
  id: string
  name: string
  active: boolean
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loadingSession, setLoadingSession] = useState(true)
  const [selectedServer, setSelectedServer] = useState<Server | null>(null)
  const [showRecap, setShowRecap] = useState(false)
  const [showPerformances, setShowPerformances] = useState(false)
  const [showBackOffice, setShowBackOffice] = useState(false)
  const [showHistorique, setShowHistorique] = useState(false)
  const [showParametres, setShowParametres] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
      setLoadingSession(false)
    })
  }, [])

  if (loadingSession) {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>
  }

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />
  }

  const resetAll = () => {
    setSelectedServer(null)
    setShowRecap(false)
    setShowPerformances(false)
    setShowBackOffice(false)
    setShowHistorique(false)
    setShowParametres(false)
  }

  if (showParametres) {
    return (
      <Parametres
        onBack={() => setShowParametres(false)}
        onOpenRecap={() => { resetAll(); setShowRecap(true) }}
        onOpenPerformances={() => { resetAll(); setShowPerformances(true) }}
        onOpenBackOffice={() => { resetAll(); setShowBackOffice(true) }}
        onOpenHistorique={() => { resetAll(); setShowHistorique(true) }}
      />
    )
  }

  if (showHistorique) {
    return (
      <Historique
        onBack={() => setShowHistorique(false)}
        onOpenRecap={() => { resetAll(); setShowRecap(true) }}
        onOpenPerformances={() => { resetAll(); setShowPerformances(true) }}
        onOpenBackOffice={() => { resetAll(); setShowBackOffice(true) }}
        onOpenParametres={() => { resetAll(); setShowParametres(true) }}
      />
    )
  }

  if (showBackOffice) {
    return (
      <BackOffice
        onBack={() => setShowBackOffice(false)}
        onOpenRecap={() => { resetAll(); setShowRecap(true) }}
        onOpenPerformances={() => { resetAll(); setShowPerformances(true) }}
        onOpenHistorique={() => { resetAll(); setShowHistorique(true) }}
        onOpenParametres={() => { resetAll(); setShowParametres(true) }}
      />
    )
  }

  if (showPerformances) {
    return (
      <Performances
        onBack={() => setShowPerformances(false)}
        onOpenRecap={() => { resetAll(); setShowRecap(true) }}
        onOpenBackOffice={() => { resetAll(); setShowBackOffice(true) }}
        onOpenHistorique={() => { resetAll(); setShowHistorique(true) }}
        onOpenParametres={() => { resetAll(); setShowParametres(true) }}
      />
    )
  }

  if (showRecap) {
    return (
      <Recap
        onBack={() => setShowRecap(false)}
        onOpenPerformances={() => { resetAll(); setShowPerformances(true) }}
        onOpenBackOffice={() => { resetAll(); setShowBackOffice(true) }}
        onOpenHistorique={() => { resetAll(); setShowHistorique(true) }}
        onOpenParametres={() => { resetAll(); setShowParametres(true) }}
      />
    )
  }

  if (selectedServer) {
    return (
      <ServerSales
        server={selectedServer}
        onBack={() => setSelectedServer(null)}
        onOpenRecap={() => { resetAll(); setShowRecap(true) }}
        onOpenPerformances={() => { resetAll(); setShowPerformances(true) }}
        onOpenBackOffice={() => { resetAll(); setShowBackOffice(true) }}
        onOpenHistorique={() => { resetAll(); setShowHistorique(true) }}
        onOpenParametres={() => { resetAll(); setShowParametres(true) }}
      />
    )
  }

  return (
    <Dashboard
      onSelectServer={setSelectedServer}
      onOpenRecap={() => setShowRecap(true)}
      onOpenPerformances={() => setShowPerformances(true)}
      onOpenBackOffice={() => setShowBackOffice(true)}
      onOpenHistorique={() => setShowHistorique(true)}
      onOpenParametres={() => setShowParametres(true)}
    />
  )
}

export default App