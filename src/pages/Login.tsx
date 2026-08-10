import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { getInitialTheme, applyTheme } from '../lib/theme'
import AnimatedLines from '../components/AnimatedLines'

interface LoginProps {
  onLogin: () => void
}

type Mode = 'login' | 'signup' | 'forgot' | 'forgot-sent' | 'reset' | 'pending-approval'

export default function Login({ onLogin }: LoginProps) {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    applyTheme(getInitialTheme())

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('reset')
      }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const resetMessages = () => {
    setError('')
    setInfo('')
  }

  const checkApprovalAndLogin = async () => {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) {
      setError('Une erreur est survenue, réessaie.')
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('approved')
      .eq('id', userData.user.id)
      .single()

    setLoading(false)

    if (!profile?.approved) {
      await supabase.auth.signOut()
      setMode('pending-approval')
      return
    }

    onLogin()
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    resetMessages()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('Email ou mot de passe incorrect.')
      setLoading(false)
      return
    }
    await checkApprovalAndLogin()
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setInfo(
      "Compte créé. Un gérant déjà autorisé doit valider ton accès avant que tu puisses te connecter. Vérifie aussi ta boîte mail si une confirmation d'adresse est demandée."
    )
    setMode('login')
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    resetMessages()
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setMode('forgot-sent')
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    await checkApprovalAndLogin()
  }

  const titles: Record<Mode, string> = {
    login: 'Connecte-toi pour continuer',
    signup: 'Crée ton compte gérant',
    forgot: 'Réinitialiser ton mot de passe',
    'forgot-sent': 'Vérifie ta boîte mail',
    reset: 'Choisis un nouveau mot de passe',
    'pending-approval': 'Compte en attente de validation',
  }

  return (
    <div className="min-h-screen w-full bg-white bg-[url('/background-light.jpg')] dark:bg-[#050818] dark:bg-[url('/background.jpg')] bg-cover bg-center relative overflow-hidden flex items-center justify-center p-4">
      <div className="pointer-events-none absolute inset-0 bg-white/60 dark:hidden">
        <AnimatedLines color="124,58,237" lineCount={8} /> 

        <div className="absolute -top-32 -right-32 w-96 h-96 bg-violet-200/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-200/50 rounded-full blur-3xl" />
      </div>
      <div className="hidden dark:block absolute inset-0 bg-[#050818]/40">
        <AnimatedLines color="180,190,255" lineCount={8} />
      </div>

      <div className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-8 animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet-600 flex items-center justify-center text-white font-bold text-xl mb-4">
            B
          </div>
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 text-center">{titles[mode]}</h1>
        </div>

        {info && (
          <p className="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950 rounded-lg px-3 py-2 mb-4">{info}</p>
        )}
        {error && (
          <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2 mb-4">{error}</p>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Email</label>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ton@email.com"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Mot de passe</label>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages()
                    setMode('forgot')
                  }}
                  className="text-xs text-violet-600 hover:text-violet-700 font-medium"
                >
                  Oublié ?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
            <p className="text-xs text-center text-gray-400 dark:text-gray-500">
              Pas encore de compte ?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages()
                  setMode('signup')
                }}
                className="text-violet-600 hover:text-violet-700 font-medium"
              >
                Créer un compte
              </button>
            </p>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignup} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Email</label>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ton@email.com"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Mot de passe</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 caractères minimum"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Confirme le mot de passe</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
            >
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>
            <p className="text-xs text-center text-gray-400 dark:text-gray-500">
              Déjà un compte ?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages()
                  setMode('login')
                }}
                className="text-violet-600 hover:text-violet-700 font-medium"
              >
                Se connecter
              </button>
            </p>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
            <p className="text-xs text-gray-400 dark:text-gray-500 -mt-2">
              Entre ton email, on t'envoie un lien pour choisir un nouveau mot de passe.
            </p>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Email</label>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ton@email.com"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
            >
              {loading ? 'Envoi...' : 'Envoyer le lien'}
            </button>
            <button
              type="button"
              onClick={() => {
                resetMessages()
                setMode('login')
              }}
              className="text-xs text-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              ← Retour à la connexion
            </button>
          </form>
        )}

        {mode === 'forgot-sent' && (
          <div className="flex flex-col gap-4 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Un email a été envoyé à <span className="font-medium text-gray-700 dark:text-gray-200">{email}</span>.
              Clique sur le lien qu'il contient pour choisir un nouveau mot de passe.
            </p>
            <button
              onClick={() => {
                resetMessages()
                setMode('login')
              }}
              className="text-xs text-violet-600 hover:text-violet-700 font-medium"
            >
              ← Retour à la connexion
            </button>
          </div>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Nouveau mot de passe</label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 caractères minimum"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Confirme le mot de passe</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
            >
              {loading ? 'Enregistrement...' : 'Changer le mot de passe'}
            </button>
          </form>
        )}

        {mode === 'pending-approval' && (
          <div className="flex flex-col gap-4 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ton compte existe mais n'a pas encore été validé par un gérant déjà autorisé. Demande-lui de
              t'approuver depuis le Back-office, puis reviens te connecter.
            </p>
            <button
              onClick={() => {
                resetMessages()
                setMode('login')
              }}
              className="text-xs text-violet-600 hover:text-violet-700 font-medium"
            >
              ← Retour à la connexion
            </button>
          </div>
        )}
      </div>
    </div>
  )
}