import { useState } from 'react'

type ModalKey = 'mentions' | 'confidentialite' | 'support' | null

export default function Footer() {
  const year = new Date().getFullYear()
  const [open, setOpen] = useState<ModalKey>(null)

  const titles: Record<Exclude<ModalKey, null>, string> = {
    mentions: 'Mentions légales',
    confidentialite: 'Confidentialité',
    support: 'Support',
  }

  return (
    <footer className="border-t border-violet-100/60 dark:border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 dark:text-gray-500">
        <p>© {year} Bar Manager — Tous droits réservés.</p>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setOpen('mentions')}
            className="btn-interactive hover:text-violet-600 dark:hover:text-violet-300"
          >
            Mentions légales
          </button>
          <button
            onClick={() => setOpen('confidentialite')}
            className="btn-interactive hover:text-violet-600 dark:hover:text-violet-300"
          >
            Confidentialité
          </button>
          <button
            onClick={() => setOpen('support')}
            className="btn-interactive hover:text-violet-600 dark:hover:text-violet-300"
          >
            Support
          </button>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(null)}
        >
          <div
            className="animate-fade-in card-surface !bg-white dark:!bg-gray-900 !rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-violet-500 to-transparent rounded-full" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{titles[open]}</h2>
              <button
                onClick={() => setOpen(null)}
                className="btn-interactive w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-violet-50 dark:hover:bg-white/10 hover:text-violet-600"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-3">
              {open === 'mentions' && (
                <>
                  <p>
                    Bar Manager est un logiciel de gestion interne destiné à l'établissement qui l'exploite.
                    Cette application n'est pas un service public et son usage est réservé au personnel autorisé
                    de l'établissement.
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">Éditeur :</span> à compléter
                    avec le nom de l'établissement, son adresse et ses coordonnées de contact.
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">Hébergement des données :</span>{' '}
                    les données de vente et de comptes sont stockées via Supabase.
                  </p>
                </>
              )}

              {open === 'confidentialite' && (
                <>
                  <p>
                    Les données enregistrées dans Bar Manager (ventes, serveurs, comptes) sont utilisées
                    uniquement pour le fonctionnement interne de l'établissement : suivi des ventes,
                    performances et gestion des accès.
                  </p>
                  <p>
                    Aucune donnée n'est revendue ni partagée avec des tiers à des fins commerciales. Les comptes
                    utilisateurs sont protégés par mot de passe et validés manuellement par un gérant avant tout
                    accès.
                  </p>
                  <p>
                    Pour toute question sur les données conservées ou une demande de suppression, contacte le
                    gérant de l'établissement.
                  </p>
                </>
              )}

              {open === 'support' && (
                <>
                  <p>Besoin d'aide sur Bar Manager ? Contacte le gérant ou l'administrateur de l'application.</p>
                  <a
                    href="mailto:contact@bar-manager.local"
                    className="btn-interactive inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm shadow-violet-500/30"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="M22 6l-10 7L2 6" />
                    </svg>
                    Envoyer un email
                  </a>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Si aucun client mail n'est configuré sur cet appareil, écris directement à
                    contact@bar-manager.local.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}