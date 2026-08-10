export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-gray-100 dark:border-gray-800 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 dark:text-gray-500">
        <p>© {year} Bar Manager — Tous droits réservés.</p>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            Mentions légales
          </a>
          <a href="#" className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            Confidentialité
          </a>
          <a
            href="mailto:contact@bar-manager.local"
            className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            Support
          </a>
        </div>
      </div>
    </footer>
  )
}