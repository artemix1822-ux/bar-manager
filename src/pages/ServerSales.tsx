import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Layout from '../components/Layout'
import AnimatedNumber from '../components/AnimatedNumber'

interface Server {
  id: string
  name: string
}

interface Category {
  id: string
  name: string
  parent_id: string | null
}

interface Product {
  id: string
  name: string
  default_price: number
  category_id: string
}

interface Sale {
  id: string
  product_id: string
  price: number
  payment_method: 'espece' | 'wave'
  returned: boolean
  products: { name: string } | null
}

interface ServerSalesProps {
  server: Server
  onBack: () => void
  onOpenRecap: () => void
  onOpenPerformances: () => void
  onOpenBackOffice: () => void
  onOpenHistorique: () => void
  onOpenParametres: () => void
}

export default function ServerSales({
  server,
  onBack,
  onOpenRecap,
  onOpenPerformances,
  onOpenBackOffice,
  onOpenHistorique,
  onOpenParametres,
}: ServerSalesProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [selectedSubCategory, setSelectedSubCategory] = useState<Category | null>(null)
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null)
  const [pendingPrice, setPendingPrice] = useState('')
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newProductName, setNewProductName] = useState('')
  const [newProductPrice, setNewProductPrice] = useState('')

  const fetchAll = async () => {
    const { data: cats } = await supabase.from('categories').select('*').order('name')
    if (cats) setCategories(cats)

    const { data: prods } = await supabase.from('products').select('*').order('name')
    if (prods) setProducts(prods)

    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)

    const { data: salesData } = await supabase
      .from('sales')
      .select('id, product_id, price, payment_method, returned, products(name)')
      .eq('server_id', server.id)
      .gte('created_at', startOfDay.toISOString())
      .order('created_at', { ascending: false })

    if (salesData) setSales(salesData as any)
  }

  useEffect(() => {
    fetchAll()

    // Rafraîchissement automatique en direct, toutes les 20 secondes
    const interval = setInterval(fetchAll, 20000)
    return () => clearInterval(interval)
  }, [])

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCategoryName.trim()) return
    await supabase.from('categories').insert({
      name: newCategoryName.trim(),
      type: 'boisson',
      parent_id: selectedCategory ? selectedCategory.id : null,
    })
    setNewCategoryName('')
    setShowAddCategory(false)
    fetchAll()
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    const targetCategory = selectedSubCategory || selectedCategory
    if (!newProductName.trim() || !targetCategory) return
    await supabase.from('products').insert({
      name: newProductName.trim(),
      default_price: Number(newProductPrice) || 0,
      category_id: targetCategory.id,
    })
    setNewProductName('')
    setNewProductPrice('')
    setShowAddProduct(false)
    fetchAll()
  }

  const openPendingSale = (product: Product) => {
    setPendingProduct(product)
    setPendingPrice(String(product.default_price))
  }

  const confirmSale = async (paymentMethod: 'espece' | 'wave') => {
    if (!pendingProduct) return
    const { data: userData } = await supabase.auth.getUser()

    await supabase.from('sales').insert({
      server_id: server.id,
      product_id: pendingProduct.id,
      price: Number(pendingPrice) || 0,
      payment_method: paymentMethod,
      entered_by: userData.user?.id,
    })

    setPendingProduct(null)
    setPendingPrice('')
    fetchAll()
  }

  const handleUndo = async (saleId: string) => {
    await supabase.from('sales').delete().eq('id', saleId)
    fetchAll()
  }

  const handleToggleReturn = async (sale: Sale) => {
    await supabase.from('sales').update({ returned: !sale.returned }).eq('id', sale.id)
    fetchAll()
  }

  const totalEspece = sales
    .filter((s) => s.payment_method === 'espece')
    .reduce((sum, s) => sum + Number(s.price), 0)

  const totalWave = sales
    .filter((s) => s.payment_method === 'wave')
    .reduce((sum, s) => sum + Number(s.price), 0)

  const nbRetours = sales.filter((s) => s.returned).length

  const topCategories = categories.filter((c) => !c.parent_id)
  const subCategories = selectedCategory
    ? categories.filter((c) => c.parent_id === selectedCategory.id)
    : []

  const activeCategory = selectedSubCategory || selectedCategory
  const categoryProducts = activeCategory
    ? products.filter((p) => p.category_id === activeCategory.id)
    : []

  const handleSelectTopCategory = (cat: Category) => {
    setSelectedCategory(cat)
    setSelectedSubCategory(null)
  }

  const handleBackToTopCategories = () => {
    setSelectedCategory(null)
    setSelectedSubCategory(null)
  }

  const handleBackToSubCategories = () => {
    setSelectedSubCategory(null)
  }

  const categoryColors = [
    'from-violet-500 to-indigo-600',
    'from-rose-400 to-orange-500',
    'from-emerald-400 to-teal-600',
    'from-sky-400 to-blue-600',
    'from-amber-400 to-pink-500',
    'from-fuchsia-500 to-purple-600',
  ]

  return (
    <Layout
      active="serveurs"
      onGoHome={onBack}
      onOpenRecap={onOpenRecap}
      onOpenPerformances={onOpenPerformances}
      onOpenBackOffice={onOpenBackOffice}
      onOpenHistorique={onOpenHistorique}
      onOpenParametres={onOpenParametres}
    >
      {/* En-tête serveur */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full card-surface flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-violet-600 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-violet-500/30">
              {server.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight leading-tight">{server.name}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Point de vente</p>
            </div>
          </div>
        </div>
        {nbRetours > 0 && (
          <span className="text-xs font-medium text-orange-700 bg-orange-100 dark:bg-orange-500/10 dark:text-orange-300 px-3 py-1.5 rounded-full">
            {nbRetours} retour(s) signalé(s)
          </span>
        )}
      </div>

      {/* Totaux du jour pour ce serveur */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card-surface p-4 animate-fade-in border-l-4 !border-l-emerald-500">
          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Espèce (à reverser)</p>
          <AnimatedNumber
            value={totalEspece}
            suffix=" F"
            className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1 block"
          />
        </div>
        <div className="card-surface p-4 animate-fade-in border-l-4 !border-l-blue-500">
          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Wave</p>
          <AnimatedNumber
            value={totalWave}
            suffix=" F"
            className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1 block"
          />
        </div>
      </div>

      {/* Fil d'ariane catégories */}
      {(selectedCategory || selectedSubCategory) && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <button onClick={handleBackToTopCategories} className="hover:text-violet-600 font-medium">
            Catégories
          </button>
          {selectedCategory && (
            <>
              <span>/</span>
              <button
                onClick={handleBackToSubCategories}
                className={`hover:text-violet-600 font-medium ${!selectedSubCategory ? 'text-violet-600' : ''}`}
              >
                {selectedCategory.name}
              </button>
            </>
          )}
          {selectedSubCategory && (
            <>
              <span>/</span>
              <span className="text-violet-600 font-medium">{selectedSubCategory.name}</span>
            </>
          )}
        </div>
      )}

      {!selectedCategory && (
        <>
          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Catégories</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
            {topCategories.map((cat, index) => (
              <button
                key={cat.id}
                onClick={() => handleSelectTopCategory(cat)}
                className="animate-fade-in card-surface p-4 flex items-center gap-3 hover:shadow-lg hover:-translate-y-0.5 hover:!border-violet-300 transition-all duration-150 text-left"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <span
                  className={`w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br ${
                    categoryColors[index % categoryColors.length]
                  } flex items-center justify-center text-white font-bold text-sm shadow-sm`}
                >
                  {cat.name.charAt(0).toUpperCase()}
                </span>
                <span className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{cat.name}</span>
              </button>
            ))}

            {!showAddCategory ? (
              <button
                onClick={() => setShowAddCategory(true)}
                className="border-2 border-dashed border-violet-200 dark:border-white/20 rounded-2xl p-4 flex items-center justify-center gap-2 text-violet-400 hover:border-violet-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-white/5 transition-colors"
              >
                <span className="text-lg leading-none">+</span>
                <span className="text-sm font-medium">Ajouter</span>
              </button>
            ) : (
              <form onSubmit={handleAddCategory} className="card-surface p-3 flex flex-col gap-2">
                <input
                  autoFocus
                  placeholder="Nom catégorie"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-violet-600 text-white rounded-lg py-1.5 text-xs font-semibold">
                    Ajouter
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(false)}
                    className="flex-1 bg-gray-200 dark:bg-white/10 dark:text-gray-300 rounded-lg py-1.5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}

      {selectedCategory && !selectedSubCategory && subCategories.length > 0 && (
        <>
          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">{selectedCategory.name}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
            {subCategories.map((sub, index) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubCategory(sub)}
                className="animate-fade-in card-surface p-4 font-semibold text-gray-800 dark:text-gray-200 text-sm hover:shadow-lg hover:-translate-y-0.5 hover:!border-violet-300 transition-all duration-150"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {sub.name}
              </button>
            ))}

            {!showAddCategory ? (
              <button
                onClick={() => setShowAddCategory(true)}
                className="border-2 border-dashed border-violet-200 dark:border-white/20 rounded-2xl p-4 text-violet-400 hover:border-violet-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-white/5 transition-colors text-sm font-medium"
              >
                + Ajouter
              </button>
            ) : (
              <form onSubmit={handleAddCategory} className="card-surface p-3 flex flex-col gap-2">
                <input
                  autoFocus
                  placeholder="Nom sous-catégorie"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-violet-600 text-white rounded-lg py-1.5 text-xs font-semibold">
                    Ajouter
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(false)}
                    className="flex-1 bg-gray-200 dark:bg-white/10 dark:text-gray-300 rounded-lg py-1.5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}

      {selectedCategory && (selectedSubCategory || subCategories.length === 0) && (
        <>
          <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">{activeCategory?.name}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
            {categoryProducts.map((prod, index) => (
              <button
                key={prod.id}
                onClick={() => openPendingSale(prod)}
                className="animate-fade-in card-surface p-4 text-left hover:shadow-lg hover:-translate-y-0.5 hover:!border-violet-300 transition-all duration-150 group"
                style={{ animationDelay: `${index * 25}ms` }}
              >
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm group-hover:text-violet-700 dark:group-hover:text-violet-300">
                  {prod.name}
                </p>
                <p className="text-xs text-violet-600 dark:text-violet-400 font-bold mt-1.5">
                  {prod.default_price} FCFA
                </p>
              </button>
            ))}

            {!showAddProduct ? (
              <button
                onClick={() => setShowAddProduct(true)}
                className="border-2 border-dashed border-violet-200 dark:border-white/20 rounded-2xl p-4 text-violet-400 hover:border-violet-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-white/5 transition-colors text-sm font-medium"
              >
                + Ajouter
              </button>
            ) : (
              <form onSubmit={handleAddProduct} className="card-surface p-3 flex flex-col gap-2">
                <input
                  autoFocus
                  placeholder="Nom produit"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <input
                  type="number"
                  placeholder="Prix par défaut"
                  value={newProductPrice}
                  onChange={(e) => setNewProductPrice(e.target.value)}
                  className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-violet-600 text-white rounded-lg py-1.5 text-xs font-semibold">
                    Ajouter
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="flex-1 bg-gray-200 dark:bg-white/10 dark:text-gray-300 rounded-lg py-1.5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}

      {/* Modale de confirmation de vente */}
      {pendingProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in border-t-4 border-violet-500">
            <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-4">{pendingProduct.name}</h3>
            <label className="text-xs text-gray-600 dark:text-gray-400 font-medium">Prix</label>
            <input
              type="number"
              value={pendingPrice}
              onChange={(e) => setPendingPrice(e.target.value)}
              className="border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 py-2 w-full mt-1 mb-4 focus:outline-none focus:ring-2 focus:ring-violet-400 text-lg font-semibold"
            />
            <div className="grid grid-cols-2 gap-3 mb-3">
              <button
                onClick={() => confirmSale('espece')}
                className="btn-interactive bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-3 font-semibold shadow-sm shadow-emerald-500/30"
              >
                Espèce
              </button>
              <button
                onClick={() => confirmSale('wave')}
                className="btn-interactive bg-blue-500 hover:bg-blue-600 text-white rounded-xl py-3 font-semibold shadow-sm shadow-blue-500/30"
              >
                Wave
              </button>
            </div>
            <button
              onClick={() => setPendingProduct(null)}
              className="w-full text-gray-500 text-sm hover:text-gray-700 dark:hover:text-gray-300"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3 mt-4">Ventes du jour</p>
      <div className="card-surface divide-y divide-gray-100 dark:divide-white/10 overflow-hidden">
        {sales.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400 text-sm text-center p-6">Aucune vente pour l'instant.</p>
        )}
        {sales.map((sale) => (
          <div key={sale.id} className="flex justify-between items-center p-4 hover:bg-violet-50/50 dark:hover:bg-white/5 transition-colors">
            <div>
              <p className={`text-sm font-medium ${sale.returned ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                {sale.products?.name}
                {sale.returned && (
                  <span className="ml-2 text-xs bg-orange-100 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full no-underline inline-block">
                    Retour
                  </span>
                )}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                {sale.price} FCFA · {sale.payment_method === 'espece' ? 'Espèce' : 'Wave'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleToggleReturn(sale)}
                className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                  sale.returned
                    ? 'bg-orange-100 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
                }`}
              >
                {sale.returned ? 'Annuler retour' : 'Marquer retour'}
              </button>
              <button
                onClick={() => handleUndo(sale.id)}
                className="text-xs font-medium text-red-500 hover:text-red-700 px-2"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}