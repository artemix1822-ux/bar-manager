import { useEffect, useState, type ReactElement } from 'react'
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
  onOpenParametres: () => void
}

type Tab = 'serveurs' | 'catalogue' | 'comptes'

const avatarColors = [
  'from-violet-500 to-indigo-500',
  'from-fuchsia-500 to-violet-600',
  'from-emerald-400 to-teal-500',
  'from-sky-400 to-blue-500',
  'from-violet-400 to-purple-600',
]

const tabIcons: Record<Tab, ReactElement> = {
  serveurs: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  catalogue: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  comptes: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
    </svg>
  ),
}

export default function BackOffice({
  onBack,
  onOpenRecap,
  onOpenPerformances,
  onOpenHistorique,
  onOpenParametres,
}: BackOfficeProps) {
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
        <div className="flex justify-between items-center p-3 border-b border-gray-100 dark:border-white/10 hover:bg-violet-50/40 dark:hover:bg-white/[0.03] transition-colors">
          {editingCategoryId === cat.id ? (
            <div className="flex gap-2 flex-1">
              <input
                autoFocus
                value={editingCategoryName}
                onChange={(e) => setEditingCategoryName(e.target.value)}
                className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-2 py-1 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <button
                onClick={() => saveCategory(cat.id)}
                className="btn-interactive text-xs bg-violet-600 text-white px-3 py-1 rounded-lg font-semibold"
              >
                OK
              </button>
              <button
                onClick={() => setEditingCategoryId(null)}
                className="btn-interactive text-xs bg-gray-200 dark:bg-white/10 dark:text-gray-300 px-3 py-1 rounded-lg font-semibold"
              >
                Annuler
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setOpenCategoryId(isOpen ? null : cat.id)}
                className="font-medium text-left flex-1 text-sm text-gray-700 dark:text-gray-200 flex items-center gap-1.5"
              >
                <span
                  className={`inline-block text-violet-500 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                >
                  ▸
                </span>
                {cat.name}
              </button>
              <div className="flex gap-3 text-xs">
                <button onClick={() => startEditCategory(cat)} className="text-gray-400 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                  Renommer
                </button>
                <button onClick={() => deleteCategory(cat)} className="text-red-400 hover:text-red-600 transition-colors">
                  Supprimer
                </button>
              </div>
            </>
          )}
        </div>

        {isOpen && (
          <div className="pl-4 pb-2 animate-fade-in">
            {subCats.map((sub) => renderCategoryBlock(sub, depth + 1))}

            {catProducts.map((prod) => (
              <div key={prod.id} className="flex justify-between items-center py-2 border-b border-dashed border-gray-100 dark:border-white/10">
                {editingProductId === prod.id ? (
                  <div className="flex gap-2 flex-1 items-center">
                    <input
                      autoFocus
                      value={editingProductName}
                      onChange={(e) => setEditingProductName(e.target.value)}
                      className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-2 py-1 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                    <input
                      type="number"
                    value={editingProductPrice}
                      onChange={(e) => setEditingProductPrice(e.target.value)}
                      className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-2 py-1 w-24 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                    <button
                      onClick={() => saveProduct(prod.id)}
                      className="btn-interactive text-xs bg-violet-600 text-white px-3 py-1 rounded-lg font-semibold"
                    >
                      OK
                    </button>
                    <button
                      onClick={() => setEditingProductId(null)}
                      className="btn-interactive text-xs bg-gray-200 dark:bg-white/10 dark:text-gray-300 px-3 py-1 rounded-lg font-semibold"
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {prod.name} — <span className="text-violet-500 dark:text-violet-400 font-semibold">{prod.default_price} FCFA</span>
                    </span>
                    <div className="flex gap-3 text-xs">
                      <button onClick={() => startEditProduct(prod)} className="text-gray-400 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                        Modifier
                      </button>
                      <button onClick={() => deleteProduct(prod)} className="text-red-400 hover:text-red-600 transition-colors">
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
      onOpenParametres={onOpenParametres}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="btn-interactive w-9 h-9 rounded-full card-surface flex items-center justify-center text-gray-500 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-300"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Back-office</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Serveurs, catalogue et accès</p>
          </div>
        </div>

        <div className="flex gap-1 bg-violet-100/60 dark:bg-white/5 rounded-full p-1 border border-violet-200/40 dark:border-white/10">
          {(['serveurs', 'catalogue', 'comptes'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`btn-interactive relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                tab === t
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm shadow-violet-500/30'
                  : 'text-gray-500 dark:text-gray-400 hover:text-violet-700 dark:hover:text-violet-300'
              }`}
            >
              {tabIcons[t]}
              {t === 'serveurs' ? 'Serveurs' : t === 'catalogue' ? 'Catégories & Produits' : 'Comptes'}
              {t === 'comptes' && pendingProfiles.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center animate-glow-pulse">
                  {pendingProfiles.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <>
          {tab === 'serveurs' && (
            <>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Désactiver un serveur le retire des écrans de vente, mais garde tout son historique.
              </p>
              <div className="flex flex-col gap-2">
                {servers.length === 0 && (
                  <p className="text-gray-400 text-sm text-center p-6 card-surface">
                    Aucun serveur pour l'instant.
                  </p>
                )}
                {servers.map((server, index) => (
                  <div
                    key={server.id}
                    className="card-surface p-4 flex justify-between items-center animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm ${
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
                      className={`btn-interactive text-xs font-semibold px-3 py-1.5 rounded-full ${
                        server.active
                          ? 'bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20'
                          : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-500/20'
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
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Clique sur une catégorie pour voir son contenu. Pour ajouter de nouvelles catégories/produits, utilise le "+"
                depuis un écran de vente.
              </p>
              <div className="card-surface overflow-hidden">
                {topCategories.map((cat) => renderCategoryBlock(cat, 0))}
                {topCategories.length === 0 && (
                  <p className="text-gray-400 text-sm text-center p-6">Aucune catégorie pour l'instant.</p>
                )}
              </div>
            </>
          )}

          {tab === 'comptes' && (
            <>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Un nouveau compte créé via "Créer un compte" doit être validé ici avant de pouvoir se connecter.
              </p>

              {pendingProfiles.length > 0 && (
                <>
                  <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm mb-3">
                    En attente de validation ({pendingProfiles.length})
                  </p>
                  <div className="flex flex-col gap-2 mb-6">
                    {pendingProfiles.map((profile, index) => (
                      <div
                        key={profile.id}
                        className="bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 rounded-2xl p-4 flex justify-between items-center animate-fade-in"
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{profile.email}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            Inscrit le {new Date(profile.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <button
                          onClick={() => approveProfile(profile)}
                          className="btn-interactive text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm shadow-emerald-500/30"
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
                  <p className="text-gray-400 text-sm text-center p-6 card-surface">
                    Aucun compte actif.
                  </p>
                )}
                {approvedProfiles.map((profile, index) => (
                  <div
                    key={profile.id}
                    className="card-surface p-4 flex justify-between items-center animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {profile.email}
                        {profile.id === currentUserId && (
                          <span className="ml-2 text-xs text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/10 px-2 py-0.5 rounded-full font-semibold">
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
                        className="btn-interactive text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20"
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