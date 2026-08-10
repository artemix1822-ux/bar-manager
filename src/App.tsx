import { useState, useEffect } from 'react'
import { supabase } from './lib/supabaseClient'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ServerSales from './pages/ServerSales'
import Recap from './pages/Recap'
import Performances from './pages/Performances'
import BackOffice from './pages/BackOffice'
import Historique from './pages/Historique'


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

  if (showHistorique) {
    return (
      <Historique
        onBack={() => setShowHistorique(false)}
        onOpenRecap={() => {
          setShowHistorique(false)
          setShowRecap(true)
        }}
        onOpenPerformances={() => {
          setShowHistorique(false)
          setShowPerformances(true)
        }}
        onOpenBackOffice={() => {
          setShowHistorique(false)
          setShowBackOffice(true)
        }}
      />
    )
  }

  if (showBackOffice) {
    return (
      <BackOffice
        onBack={() => setShowBackOffice(false)}
        onOpenRecap={() => {
          setShowBackOffice(false)
          setShowRecap(true)
        }}
        onOpenPerformances={() => {
          setShowBackOffice(false)
          setShowPerformances(true)
        }}
        onOpenHistorique={() => {
          setShowBackOffice(false)
          setShowHistorique(true)
        }}
      />
    )
  }

  if (showPerformances) {
    return (
      <Performances
        onBack={() => setShowPerformances(false)}
        onOpenRecap={() => {
          setShowPerformances(false)
          setShowRecap(true)
        }}
        onOpenBackOffice={() => {
          setShowPerformances(false)
          setShowBackOffice(true)
        }}
        onOpenHistorique={() => {
          setShowPerformances(false)
          setShowHistorique(true)
        }}
      />
    )
  }

  if (showRecap) {
    return (
      <Recap
        onBack={() => setShowRecap(false)}
        onOpenPerformances={() => {
          setShowRecap(false)
          setShowPerformances(true)
        }}
        onOpenBackOffice={() => {
          setShowRecap(false)
          setShowBackOffice(true)
        }}
        onOpenHistorique={() => {
          setShowRecap(false)
          setShowHistorique(true)
        }}
      />
    )
  }

  if (selectedServer) {
    return (
      <ServerSales
        server={selectedServer}
        onBack={() => setSelectedServer(null)}
        onOpenRecap={() => {
          setSelectedServer(null)
          setShowRecap(true)
        }}
        onOpenPerformances={() => {
          setSelectedServer(null)
          setShowPerformances(true)
        }}
        onOpenBackOffice={() => {
          setSelectedServer(null)
          setShowBackOffice(true)
        }}
        onOpenHistorique={() => {
          setSelectedServer(null)
          setShowHistorique(true)
        }}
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
    />
  )
}

export default App