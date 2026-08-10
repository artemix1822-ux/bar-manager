import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'

interface Server {
  id: string
  name: string
  active: boolean
}

interface Category {
  id: string
  name: string
  type: string
  parent_id: string | null
}

interface Product {
  id: string
  name: string
  default_price: number
  category_id: string
}

interface Profile {
  id: string
  email: string
  approved: boolean
  created_at: string
}

interface BackOfficeProps {
  onBack: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenHistorique: () => void
}

type Tab = 'serveurs' | 'catalogue' | 'comptes'

const avatarColors = [
  'from-violet-500 to-indigo-500',
  'from-rose-400 to-orange-400',
  'from-emerald-400 to-teal-500',
  'from-sky-400 to-blue-500',
  'from-amber-400 to-pink-500',
]

export default function BackOffice({ onBack, onOpenRecap, onOpenPerformances, onOpenHistorique }: BackOfficeProps) {
  const [tab, setTab] = useState<Tab>('serveurs')
  const [servers, setServers] = useState<Server[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null)

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)
  const [editingCategoryName, setEditingCategoryName] = useState('')
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [editingProductName, setEditingProductName] = useState('')
  const [editingProductPrice, setEditingProductPrice] = useState('')

  const fetchData = async () => {
    setLoading(true)
    const { data: srv } = await supabase.from('servers').select('*').order('name')
    if (srv) setServers(srv)

    const { data: cats } = await supabase.from('categories').select('*').order('name')
    if (cats) setCategories(cats)

    const { data: prods } = await supabase.from('products').select('*').order('name')
    if (prods) setProducts(prods)

    const { data: userData } = await supabase.auth.getUser()
    setCurrentUserId(userData.user?.id ?? null)

    const { data: profs } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    if (profs) setProfiles(profs)

    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const toggleActive = async (server: Server) => {
    await supabase.from('servers').update({ active: !server.active }).eq('id', server.id)
    fetchData()
  }

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id)
    setEditingCategoryName(cat.name)
  }

  const saveCategory = async (catId: string) => {
    if (!editingCategoryName.trim()) return
    await supabase.from('categories').update({ name: editingCategoryName.trim() }).eq('id', catId)
    setEditingCategoryId(null)
    fetchData()
  }

  const deleteCategory = async (cat: Category) => {
    const hasProducts = products.some((p) => p.category_id === cat.id)
    const hasSubCategories = categories.some((c) => c.parent_id === cat.id)
    if (hasProducts || hasSubCategories) {
      alert("Impossible de supprimer : cette catégorie contient encore des produits ou sous-catégories. Supprime-les d'abord.")
      return
    }
    if (!confirm(`Supprimer la catégorie "${cat.name}" ?`)) return
    await supabase.from('categories').delete().eq('id', cat.id)
    fetchData()
  }

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id)
    setEditingProductName(prod.name)
    setEditingProductPrice(String(prod.default_price))
  }

  const saveProduct = async (prodId: string) => {
    if (!editingProductName.trim()) return
    await supabase
      .from('products')
      .update({
        name: editingProductName.trim(),
        default_price: Number(editingProductPrice) || 0,
      })
      .eq('id', prodId)
    setEditingProductId(null)
    fetchData()
  }

  const deleteProduct = async (prod: Product) => {
    if (!confirm(`Supprimer "${prod.name}" ? Les ventes déjà enregistrées avec ce produit resteront dans l'historique.`)) return
    await supabase.from('products').delete().eq('id', prod.id)
    fetchData()
  }

  const approveProfile = async (profile: Profile) => {
    await supabase.from('profiles').update({ approved: true }).eq('id', profile.id)
    fetchData()
  }

  const revokeProfile = async (profile: Profile) => {
    if (!confirm(`Retirer l'accès de ${profile.email} ?`)) return
    await supabase.from('profiles').update({ approved: false }).eq('id', profile.id)
    fetchData()
  }

  const topCategories = categories.filter((c) => !c.parent_id)
  const pendingProfiles = profiles.filter((p) => !p.approved)
  const approvedProfiles = profiles.filter((p) => p.approved)

  const renderCategoryBlock = (cat: Category, depth: number) => {
    const subCats = categories.filter((c) => c.parent_id === cat.id)
    const catProducts = products.filter((p) => p.category_id === cat.id)
    const isOpen = openCategoryId === cat.id

    return (
      <div key={cat.id} className={depth > 0 ? 'ml-4' : ''}>
        <div className="flex justify-between items-center p-3 border-b border-gray-100 dark:border-gray-700">
          {editingCategoryId === cat.id ? (
            <div className="flex gap-2 flex-1">
              <input
                autoFocus
                value={editingCategoryName}
                onChange={(e) => setEditingCategoryName(e.target.value)}
                className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-2 py-1 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <button
                onClick={() => saveCategory(cat.id)}
                className="text-xs bg-violet-600 text-white px-3 py-1 rounded-lg font-semibold"
              >
                OK
              </button>
              <button
                onClick={() => setEditingCategoryId(null)}
                className="text-xs bg-gray-200 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-lg font-semibold"
              >
                Annuler
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setOpenCategoryId(isOpen ? null : cat.id)}
                className="font-medium text-left flex-1 text-sm text-gray-700 dark:text-gray-200"
              >
                {isOpen ? '▾' : '▸'} {cat.name}
              </button>
              <div className="flex gap-3 text-xs">
                <button onClick={() => startEditCategory(cat)} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                  Renommer
                </button>
                <button onClick={() => deleteCategory(cat)} className="text-red-400 hover:text-red-600">
                  Supprimer
                </button>
              </div>
            </>
          )}
        </div>

        {isOpen && (
          <div className="pl-4 pb-2">
            {subCats.map((sub) => renderCategoryBlock(sub, depth + 1))}

            {catProducts.map((prod) => (
              <div key={prod.id} className="flex justify-between items-center py-2 border-b border-dashed border-gray-100 dark:border-gray-700">
                {editingProductId === prod.id ? (
                  <div className="flex gap-2 flex-1 items-center">
                    <input
                      autoFocus
                      value={editingProductName}
                      onChange={(e) => setEditingProductName(e.target.value)}
                      className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-2 py-1 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                    <input
                      type="number"
                      value={editingProductPrice}
                      onChange={(e) => setEditingProductPrice(e.target.value)}
                      className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-2 py-1 w-24 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                    <button
                      onClick={() => saveProduct(prod.id)}
                      className="text-xs bg-violet-600 text-white px-3 py-1 rounded-lg font-semibold"
                    >
                      OK
                    </button>
                    <button
                      onClick={() => setEditingProductId(null)}
                      className="text-xs bg-gray-200 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-lg font-semibold"
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {prod.name} — <span className="text-gray-400 dark:text-gray-500">{prod.default_price} FCFA</span>
                    </span>
                    <div className="flex gap-3 text-xs">
                      <button onClick={() => startEditProduct(prod)} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                        Modifier
                      </button>
                      <button onClick={() => deleteProduct(prod)} className="text-red-400 hover:text-red-600">
                        Supprimer
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            {subCats.length === 0 && catProducts.length === 0 && (
              <p className="text-xs text-gray-300 dark:text-gray-600 py-2">Aucun produit dans cette catégorie.</p>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <Layout
      active="backoffice"
      onGoHome={onBack}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={onOpenPerformances}
      onOpenBackOffice={() => {}}
      onOpenHistorique={onOpenHistorique}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 tracking-tight">Back-office</h1>
        </div>

        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-full p-1">
          <button
            onClick={() => setTab('serveurs')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 ${
              tab === 'serveurs'
                ? 'bg-white dark:bg-gray-900 text-violet-600 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            Serveurs
          </button>
          <button
            onClick={() => setTab('catalogue')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 ${
              tab === 'catalogue'
                ? 'bg-white dark:bg-gray-900 text-violet-600 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            Catégories & Produits
          </button>
          <button
            onClick={() => setTab('comptes')}
            className={`relative px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 ${
              tab === 'comptes'
                ? 'bg-white dark:bg-gray-900 text-violet-600 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            Comptes
            {pendingProfiles.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                {pendingProfiles.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Chargement...</p>
      ) : (
        <>
          {tab === 'serveurs' && (
            <>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
                Désactiver un serveur le retire des écrans de vente, mais garde tout son historique.
              </p>
              <div className="flex flex-col gap-2">
                {servers.length === 0 && (
                  <p className="text-gray-400 text-sm text-center p-6 bg-white/70 dark:bg-gray-900/70 rounded-2xl border border-gray-100 dark:border-gray-800">
                    Aucun serveur pour l'instant.
                  </p>
                )}
                {servers.map((server, index) => (
                  <div
                    key={server.id}
                    className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm border border-gray-100 dark:border-gray-800 rounded-2xl p-4 flex justify-between items-center animate-fade-in"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                          server.active
                            ? `bg-gradient-to-br ${avatarColors[index % avatarColors.length]}`
                            : 'bg-gray-300 dark:bg-gray-700'
                        }`}
                      >
                        {server.name.charAt(0).toUpperCase()}
                      </span>
                      <p
                        className={`text-sm font-medium ${
                          !server.active ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-200'
                        }`}
                      >
                        {server.name}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleActive(server)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                        server.active
                          ? 'bg-red-50 dark:bg-red-950 text-red-500 hover:bg-red-100'
                          : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 hover:bg-emerald-100'
                      }`}
                    >
                      {server.active ? 'Désactiver' : 'Réactiver'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'catalogue' && (
            <>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
                Clique sur une catégorie pour voir son contenu. Pour ajouter de nouvelles catégories/produits, utilise le "+"
                depuis un écran de vente.
              </p>
              <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                {topCategories.map((cat) => renderCategoryBlock(cat, 0))}
              </div>
            </>
          )}

          {tab === 'comptes' && (
            <>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
                Un nouveau compte créé via "Créer un compte" doit être validé ici avant de pouvoir se connecter.
              </p>

              {pendingProfiles.length > 0 && (
                <>
                  <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm mb-3">
                    En attente de validation ({pendingProfiles.length})
                  </p>
                  <div className="flex flex-col gap-2 mb-6">
                    {pendingProfiles.map((profile) => (
                      <div
                        key={profile.id}
                        className="bg-orange-50 dark:bg-orange-950 border border-orange-100 dark:border-orange-900 rounded-2xl p-4 flex justify-between items-center animate-fade-in"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{profile.email}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            Inscrit le {new Date(profile.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <button
                          onClick={() => approveProfile(profile)}
                          className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                        >
                          Approuver
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm mb-3">Comptes actifs</p>
              <div className="flex flex-col gap-2">
                {approvedProfiles.length === 0 && (
                  <p className="text-gray-400 text-sm text-center p-6 bg-white/70 dark:bg-gray-900/70 rounded-2xl border border-gray-100 dark:border-gray-800">
                    Aucun compte actif.
                  </p>
                )}
                {approvedProfiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm border border-gray-100 dark:border-gray-800 rounded-2xl p-4 flex justify-between items-center animate-fade-in"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {profile.email}
                        {profile.id === currentUserId && (
                          <span className="ml-2 text-xs text-violet-600 bg-violet-50 dark:bg-violet-950 px-2 py-0.5 rounded-full">
                            Toi
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        Inscrit le {new Date(profile.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    {profile.id !== currentUserId && (
                      <button
                        onClick={() => revokeProfile(profile)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-950 text-red-500 hover:bg-red-100 transition-colors"
                      >
                        Retirer l'accès
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </Layout>
  )
}