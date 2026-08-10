import TopNav from './TopNav'
import Footer from './Footer'
import AnimatedLines from './AnimatedLines'

interface LayoutProps {
  active: 'serveurs' | 'historique' | 'performances' | 'backoffice' | 'recap'
  onGoHome: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  children: React.ReactNode
}

export default function Layout({
  active,
  onGoHome,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen w-full bg-white bg-[url('/background-light.jpg')] dark:bg-[#050818] dark:bg-[url('/background.jpg')] bg-cover bg-center bg-fixed relative overflow-x-hidden transition-colors">
      {/* Mode clair : voile blanc doux + lignes animées violettes discrètes */}
      <div className="pointer-events-none fixed inset-0 bg-white/60 dark:hidden">
        <AnimatedLines color="124,58,237" lineCount={10} />
      </div>

      {/* Mode sombre : voile sombre + lignes animées claires */}
      <div className="hidden dark:block fixed inset-0 bg-[#050818]/40">
        <AnimatedLines color="180,190,255" lineCount={10} />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <div className="sticky top-0 z-20 bg-white/80 dark:bg-[#0a0f2c]/70 backdrop-blur-md">
          <TopNav
            active={active}
            onGoHome={onGoHome}
            onOpenRecap={onOpenRecap}
            onOpenPerformances={onOpenPerformances}
            onOpenBackOffice={onOpenBackOffice}
            onOpenHistorique={onOpenHistorique}
          />
        </div>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6">{children}</main>

        <Footer />
      </div>
    </div>
  )
}