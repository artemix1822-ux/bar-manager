import TopNav from './TopNav'
import Footer from './Footer'

interface LayoutProps {
  active: 'serveurs' | 'historique' | 'performances' | 'backoffice' | 'recap' | 'parametres'
  onGoHome: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  onOpenParametres: () => void
  children: React.ReactNode
}

export default function Layout({
  active,
  onGoHome,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
  onOpenParametres,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen w-full relative overflow-x-hidden transition-colors bg-gray-50 dark:bg-[#050818]">
      <div
        className="pointer-events-none fixed inset-0 dark:hidden"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 10% 0%, rgba(139,92,246,0.10), transparent 60%), radial-gradient(ellipse 60% 45% at 100% 10%, rgba(251,146,60,0.10), transparent 60%), radial-gradient(ellipse 55% 45% at 45% 100%, rgba(167,139,250,0.07), transparent 60%), #fafaf9',
        }}
      />

      <div
        className="pointer-events-none hidden dark:block fixed inset-0 bg-[#07040f]"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 8% -5%, rgba(139,92,246,0.16), transparent 60%), radial-gradient(ellipse 55% 45% at 100% 0%, rgba(217,70,239,0.08), transparent 55%), radial-gradient(ellipse 60% 50% at 50% 110%, rgba(76,29,149,0.18), transparent 60%), #07040f',
        }}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <div className="sticky top-0 z-20 shadow-md shadow-black/10">
          <TopNav
            active={active}
            onGoHome={onGoHome}
            onOpenRecap={onOpenRecap}
            onOpenPerformances={onOpenPerformances}
            onOpenBackOffice={onOpenBackOffice}
            onOpenHistorique={onOpenHistorique}
            onOpenParametres={onOpenParametres}
          />
        </div>

        <main key={active} className="page-transition flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  )
}