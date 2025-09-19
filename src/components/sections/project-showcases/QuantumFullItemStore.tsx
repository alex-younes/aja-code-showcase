import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Search, Sliders, ShoppingBag, Heart, Star, CheckCircle, Filter, ArrowUpDown, ChevronDown, View, X, Plus, Minus, CreditCard } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface QuantumFullItemStoreProps {
  onBack: () => void
  initialCartOpen?: boolean
  previewScale?: number
  ultraSmall?: boolean
  compactList?: boolean
  initialSelectedProductId?: number | null
}

const QuantumFullItemStore = ({ onBack, initialCartOpen = false, ultraSmall = false, compactList = false, initialSelectedProductId = null }: QuantumFullItemStoreProps) => {
  const [currentCategory, setCurrentCategory] = useState('all')
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedProduct, setSelectedProduct] = useState<number | null>(initialSelectedProductId)
  const [searchQuery, setSearchQuery] = useState('')
  const [cartItems, setCartItems] = useState<{ productId: number; quantity: number }[]>([])
  const [isCartOpen, setIsCartOpen] = useState(initialCartOpen)
  const [checkoutStage, setCheckoutStage] = useState<'cart' | 'checkout' | 'success'>('cart')

  const handleCategoryChange = (category: string) => {
    setCurrentCategory(category)
  }

  const baseByCategory = currentCategory === 'all' 
    ? products
    : products.filter(p => p.category === currentCategory)

  const baseBySearch = searchQuery.trim().length > 0
    ? baseByCategory.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : baseByCategory

  const filteredProducts = selectedProduct !== null
    ? baseBySearch.filter(p => p.id === selectedProduct)
    : baseBySearch

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const addToCart = (productId: number) => {
    setCartItems(prev => {
      const idx = prev.findIndex(i => i.productId === productId)
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 }
        return copy
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  const updateQty = (productId: number, delta: number) => {
    setCartItems(prev => {
      const next = prev
        .map(i => i.productId === productId ? { ...i, quantity: i.quantity + delta } : i)
        .filter(i => i.quantity > 0)
      return next
    })
  }

  const removeItem = (productId: number) => {
    setCartItems(prev => prev.filter(i => i.productId !== productId))
  }

  const cartDetailed = cartItems.map(ci => {
    const p = products.find(pp => pp.id === ci.productId)!
    return { ...ci, product: p, lineTotal: p.price * ci.quantity }
  })

  const subtotal = cartDetailed.reduce((sum, i) => sum + i.lineTotal, 0)
  const taxes = Math.round(subtotal * 0.08 * 100) / 100
  const total = Math.round((subtotal + taxes) * 100) / 100

  // Seed a demo cart item on mount so the badge is visible in previews
  useEffect(() => {
    const first = products[0]
    if (first) setCartItems([{ productId: first.id, quantity: 1 }])
  }, [])

  const rootRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!rootRef.current) return
    let el: HTMLElement | null = rootRef.current.parentElement as HTMLElement | null
    let appliedEl: HTMLElement | null = null
    while (el && el !== document.body) {
      const style = window.getComputedStyle(el)
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        el.classList.add('quantum-scrollbars')
        appliedEl = el
        break
      }
      el = el.parentElement as HTMLElement | null
    }
    return () => {
      if (appliedEl) appliedEl.classList.remove('quantum-scrollbars')
    }
  }, [])

  return (
    <div ref={rootRef} className="min-h-full w-full overflow-x-hidden bg-white text-gray-900 quantum-scrollbars" style={{ fontSize: ultraSmall ? '11px' : undefined }}>
      <style>{`
        .quantum-scrollbars, .quantum-scrollbars * { scrollbar-width: thin; scrollbar-color: #fb7185 transparent; }
        .quantum-scrollbars::-webkit-scrollbar, .quantum-scrollbars *::-webkit-scrollbar { width: 10px; height: 10px; }
        .quantum-scrollbars::-webkit-scrollbar-track, .quantum-scrollbars *::-webkit-scrollbar-track { background: transparent; }
        .quantum-scrollbars::-webkit-scrollbar-thumb, .quantum-scrollbars *::-webkit-scrollbar-thumb { background: linear-gradient(45deg, #fb7185, #ef4444); border-radius: 8px; }
      `}</style>
      <style>{`
        @media (max-width: 850px) {
          .q-detail-container { flex-direction: column; }
          .q-detail-left, .q-detail-right { width: 100% !important; }
          .q-detail-left { min-height: 260px; }
        }
      `}</style>
      {/* Header */}
      <header className={`sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-100 ${ultraSmall ? 'px-4 py-3' : 'px-6 py-4'} flex items-center justify-between`}>
        <div className="flex items-center">
          <button 
            onClick={onBack} 
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <svg width={ultraSmall ? 18 : 20} height={ultraSmall ? 18 : 20} viewBox="0 0 24 24" aria-hidden="true" className="text-rose-500">
              <defs>
                <linearGradient id="qg-mini" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
              </defs>
              <path fill="url(#qg-mini)" d="M12 2c5.523 0 10 4.477 10 10 0 1.79-.47 3.47-1.29 4.93l-2.2-1.27A7.98 7.98 0 0 0 20 12a8 8 0 1 0-8 8c1.89 0 3.63-.66 5-1.77v2.54A9.96 9.96 0 0 1 12 22C6.477 22 2 17.523 2 12S6.477 2 12 2Z"/>
              <circle cx="12" cy="12" r="3.5" stroke="url(#qg-mini)" strokeWidth="2" fill="none" />
            </svg>
            { !ultraSmall && <div className="font-bold text-xl text-rose-500">QUANTUM</div> }
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Sliders className="w-4 h-4" />
          </button>
          <button 
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 relative"
            onClick={() => { setIsCartOpen(true); setCheckoutStage('cart') }}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center">{cartCount}</span>
            )}
          </button>
        </div>
      </header>

      {/* Search Bar - Only show when not in split view */}
      {selectedProduct === null && (
        <div className={`${ultraSmall ? 'px-4 py-3' : 'px-6 py-4'} border-b border-gray-100 overflow-hidden`}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              className={`w-full bg-gray-50 border border-gray-200 rounded-full ${ultraSmall ? 'py-1.5' : 'py-2'} pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Category Tabs - Only show when not in split view */}
      {selectedProduct === null && (
        <div className="px-2 py-2 border-b border-gray-100 overflow-x-auto overscroll-x-contain">
          <div className="flex whitespace-nowrap">
            {categories.map(category => (
              <button
                key={category.id}
                className={`px-3 py-1.5 mx-1 rounded-full text-sm font-medium transition-colors ${
                  currentCategory === category.id
                    ? 'bg-rose-500 text-white'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => handleCategoryChange(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filters (Conditional) - Only show when not in split view */}
      <AnimatePresence initial={false}>
        {showFilters && selectedProduct === null && (
          <motion.div
            initial={{ height: 0, opacity: 0, y: -6 }}
            animate={{ height: 'auto', opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Filters</h3>
            <button className="text-rose-500 text-xs font-medium">Reset</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="border border-gray-200 rounded-lg p-2 bg-white">
              <div className="text-xs text-gray-500 mb-1">Price Range</div>
              <div className="flex items-center">
                <ArrowUpDown className="w-3 h-3 mr-1 text-gray-400" />
                <div className="text-sm">$50 - $500</div>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-2 bg-white">
              <div className="text-xs text-gray-500 mb-1">Rating</div>
              <div className="flex items-center">
                <Star className="w-3 h-3 mr-1 fill-amber-500 stroke-amber-500" />
                <div className="text-sm">4+ Stars</div>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-2 bg-white">
              <div className="text-xs text-gray-500 mb-1">Color</div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-900 rounded-full mr-1"></div>
                <div className="text-sm">Black, White...</div>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-2 bg-white">
              <div className="text-xs text-gray-500 mb-1">Availability</div>
              <div className="flex items-center">
                <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                <div className="text-sm">In Stock</div>
              </div>
            </div>
          </div>
          <button 
            className="mt-3 w-full bg-rose-500 text-white py-2 rounded-lg text-sm font-medium"
            onClick={() => setShowFilters(false)}
          >
            Apply Filters
          </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Mode & Sort - Only show when not in split view */}
      {selectedProduct === null && (
        <div className={`${ultraSmall ? 'px-3 py-2' : 'px-6 py-3'} border-b border-gray-100 flex items-center justify-between flex-wrap gap-2`}>
          <div className={`${ultraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>
            {filteredProducts.length} products
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-50 rounded-lg overflow-hidden">
              <button 
                className={`${ultraSmall ? 'w-7 h-7' : 'w-8 h-8'} flex items-center justify-center ${viewMode === 'grid' ? 'bg-rose-500 text-white' : 'text-gray-500'}`}
                onClick={() => setViewMode('grid')}
              >
                <Filter className={`${ultraSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
              </button>
              <button 
                className={`${ultraSmall ? 'w-7 h-7' : 'w-8 h-8'} flex items-center justify-center ${viewMode === 'list' ? 'bg-rose-500 text-white' : 'text-gray-500'}`}
                onClick={() => setViewMode('list')}
              >
                <View className={`${ultraSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
              </button>
            </div>
            <div className="flex items-center text-gray-700">
              <div className={`${ultraSmall ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1'} flex items-center bg-gray-50 rounded-lg`}>
                <span className="truncate max-w-[90px]">Featured</span>
                <ChevronDown className={`${ultraSmall ? 'w-3.5 h-3.5 ml-1' : 'w-4 h-4 ml-1'}`} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product List or Split View */}
      {selectedProduct !== null ? (
        /* Split View for Selected Product */
        <div className="p-4 pb-46">
          <motion.div 
            className="bg-white border border-gray-100 rounded-xl overflow-hidden flex q-detail-container min-h-[400px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Left: Product Image */}
            <div className="q-detail-left w-1/2 relative bg-gray-50 flex items-center justify-center">
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm z-10"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
              <div className="max-w-full max-h-full p-8">
                <img 
                  src={filteredProducts.find(p => p.id === selectedProduct)?.image} 
                  alt={filteredProducts.find(p => p.id === selectedProduct)?.name} 
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              {filteredProducts.find(p => p.id === selectedProduct)?.badge && (
                <div className="absolute top-4 right-4 bg-rose-500 text-white text-sm px-3 py-1 rounded-full">
                  {filteredProducts.find(p => p.id === selectedProduct)?.badge}
                </div>
              )}
            </div>

            {/* Right: Product Details */}
            <div className="q-detail-right w-1/2 p-4 md:p-6 flex flex-col">
              {(() => {
                const product = filteredProducts.find(p => p.id === selectedProduct);
                if (!product) return null;
                return (
                  <>
                    <div className="flex-1">
                      <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
                      <div className="flex items-center mb-4">
                        <div className="flex items-center text-amber-500 mr-2">
                          {Array(5).fill(0).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-amber-500 stroke-amber-500' : 'text-gray-200'}`} 
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">({product.reviews} reviews)</span>
                      </div>

                      <div className="text-2xl md:text-3xl font-bold text-rose-500 mb-6">${product.price}</div>

                      <div className="mb-6">
                        <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2">Description</h3>
                        <p className="text-gray-700 leading-relaxed text-sm md:text-base">{product.description}</p>
                      </div>

                      {product.colors.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-3">Available Colors</h3>
                          <div className="flex items-center gap-3">
                            {product.colors.map((color, i) => (
                              <div 
                                key={i} 
                                className="w-6 h-6 rounded-full border-2 border-gray-200 cursor-pointer hover:border-rose-300 transition-colors"
                                style={{ backgroundColor: 
                                  color === 'gray-900' ? '#111827' : 
                                  color === 'amber-700' ? '#b45309' : 
                                  color === 'rose-300' ? '#fda4af' : 
                                  color === 'stone-100' ? '#f5f5f4' : '#6b7280' 
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 pt-4 border-t border-gray-100">
                      <button 
                        onClick={() => {
                          addToCart(product.id);
                          setSelectedProduct(null);
                        }}
                        className="w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold py-2.5 md:py-3 px-4 md:px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                      >
                        <ShoppingBag className="w-5 h-5" />
                        Add to Cart
                      </button>
                      <button className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2 px-4 md:px-6 rounded-lg transition-colors flex items-center justify-center gap-2">
                        <Heart className={`w-5 h-5 ${product.favorite ? 'fill-rose-500 stroke-rose-500' : ''}`} />
                        {product.favorite ? 'Added to Wishlist' : 'Add to Wishlist'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </motion.div>
        </div>
      ) : (
        /* Grid View */
        <div className={`p-3 ${viewMode === 'grid' ? ((ultraSmall || compactList) ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 gap-4') : 'space-y-3'} overflow-hidden`}>
          {filteredProducts.map((product) => (
            <motion.div 
              key={product.id}
              className={`bg-white border border-gray-100 rounded-xl overflow-hidden cursor-pointer ${
                viewMode === 'list' ? 'flex' : ''
              }`}
              onClick={() => setSelectedProduct(product.id)}
              whileHover={{ y: -4, boxShadow: '0 16px 28px rgba(0,0,0,0.10)' }}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className={`${viewMode === 'list' ? 'w-1/3 min-w-0' : 'w-full'} relative`}>
                <div className="aspect-square relative">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  {product.badge && (
                    <div className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] px-2 py-1 rounded-full">
                      {product.badge}
                    </div>
                  )}
                  <button className="absolute top-2 right-2 w-7 h-7 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Heart className={`w-3.5 h-3.5 ${product.favorite ? 'fill-rose-500 stroke-rose-500' : 'text-gray-500'}`} />
                  </button>
                </div>
              </div>
              
              <div className={`p-3 ${viewMode === 'list' ? 'flex-1 min-w-0' : ''}`}>
                <div className={`${ultraSmall ? 'text-xs' : 'text-sm'} font-medium mb-1 truncate`}>{product.name}</div>
                <div className="flex items-center text-amber-500 mb-1">
                  {Array(5).fill(0).map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-amber-500 stroke-amber-500' : 'text-gray-200'}`} 
                    />
                  ))}
                  <span className="text-xs text-gray-500 ml-1">({product.reviews})</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className={`${ultraSmall ? 'text-sm' : ''} font-bold text-rose-500`}>${product.price}</div>
                  {viewMode === 'list' && (
                    <button className="bg-rose-500 text-white text-[11px] px-2.5 py-1 rounded-full" onClick={(e) => { e.stopPropagation(); addToCart(product.id) }}>
                      Add to Cart
                    </button>
                  )}
                </div>
                {viewMode === 'list' && (
                  <div className="mt-1 text-xs text-gray-500 line-clamp-2">{product.description}</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              className="absolute inset-0 bg-black/50 z-[70]" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
            />
            <motion.aside 
              className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white z-[80] shadow-xl flex flex-col"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-rose-50 to-white">
                <div className="font-semibold text-gray-900">{checkoutStage === 'cart' ? 'Your Cart' : checkoutStage === 'checkout' ? 'Checkout' : 'Order Placed'}</div>
                <button className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {checkoutStage === 'cart' && (
                <div className="flex-1 overflow-y-auto px-4 py-4">
                  {cartDetailed.length === 0 ? (
                    <div className="text-sm text-gray-500">Your cart is empty.</div>
                  ) : (
                    <div className="space-y-3">
                      {cartDetailed.map((item) => (
                        <div key={item.productId} className="flex gap-3 border border-gray-100 rounded-xl p-3 hover:shadow-sm transition-shadow">
                          <div className="w-16 h-16 rounded-md overflow-hidden bg-gray-50 ring-1 ring-gray-100">
                            <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{item.product.name}</div>
                            <div className="text-xs text-gray-500">${item.product.price} each</div>
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-2">
                                <button className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center" onClick={() => updateQty(item.productId, -1)} aria-label="Decrease quantity">
                                  <Minus className="w-3 h-3" />
                                </button>
                                <div className="text-sm w-6 text-center">{item.quantity}</div>
                                <button className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center" onClick={() => updateQty(item.productId, 1)} aria-label="Increase quantity">
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <div className="text-sm font-semibold text-gray-900">${item.lineTotal}</div>
                            </div>
                          </div>
                          <button className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center" onClick={() => removeItem(item.productId)} aria-label="Remove item">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {checkoutStage === 'checkout' && (
                <div className="flex-1 overflow-y-auto px-4 py-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Full Name</div>
                      <input className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" placeholder="John Doe" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Email</div>
                      <input type="email" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" placeholder="john@example.com" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Address</div>
                      <textarea className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" rows={3} placeholder="123 Fifth Ave, New York, NY" />
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-gray-500" />
                      <div className="text-xs text-gray-500">Payment is simulated for preview.</div>
                    </div>
                  </div>
                </div>
              )}

              {checkoutStage === 'success' && (
                <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center justify-center text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
                  <div className="font-semibold mb-1">Payment Successful</div>
                  <div className="text-sm text-gray-500">Your order has been placed. A confirmation email will be sent shortly.</div>
                </div>
              )}

              {/* Drawer Footer */}
              <div className="border-t px-4 py-3 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60">
                {checkoutStage === 'cart' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="font-medium text-gray-900">${subtotal}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Estimated Tax</span>
                      <span className="font-medium text-gray-900">${taxes}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm pt-2 border-t">
                      <span className="font-semibold">Total</span>
                      <span className="font-semibold text-gray-900">${total}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button className="flex-1 bg-gray-100 text-gray-800 py-2 rounded-md text-sm hover:bg-gray-200" onClick={() => setIsCartOpen(false)}>Continue Shopping</button>
                      <button className="flex-1 bg-rose-500 text-white py-2 rounded-md text-sm hover:bg-rose-600 disabled:opacity-60" disabled={cartDetailed.length === 0} onClick={() => setCheckoutStage('checkout')}>Proceed to Checkout</button>
                    </div>
                  </div>
                )}

                {checkoutStage === 'checkout' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm pt-2">
                      <span className="font-semibold">Total</span>
                      <span className="font-semibold text-gray-900">${total}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button className="flex-1 bg-gray-100 text-gray-800 py-2 rounded-md text-sm hover:bg-gray-200" onClick={() => setCheckoutStage('cart')}>Back</button>
                      <button className="flex-1 bg-rose-500 text-white py-2 rounded-md text-sm hover:bg-rose-600" onClick={() => { setCheckoutStage('success'); setCartItems([]) }}>Pay Now</button>
                    </div>
                  </div>
                )}

                {checkoutStage === 'success' && (
                  <div className="mt-2">
                    <button className="w-full bg-rose-500 text-white py-2 rounded-md text-sm" onClick={() => { setIsCartOpen(false); setCheckoutStage('cart') }}>Close</button>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Promo Badge */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-medium flex items-center">
        <span className="animate-pulse mr-2 w-3 h-3 bg-rose-500 rounded-full"></span>
        Free shipping on orders over $100
      </div>
    </div>
  )
}

// Sample Data
const categories = [
  { id: 'all', name: 'All' },
  { id: 'watches', name: 'Watches' },
  { id: 'handbags', name: 'Handbags' },
  { id: 'wallets', name: 'Wallets' },
  { id: 'fragrances', name: 'Fragrances' },
  { id: 'eyewear', name: 'Eyewear' },
  { id: 'jewelry', name: 'Jewelry' }
]

import bag2 from './items-quantum/bag2.jpg'
import handbag1 from './items-quantum/handbag1.webp'
import wallet1 from './items-quantum/wallet1.jpg'
import wallet3 from './items-quantum/wallet3.webp'
import perfume1 from './items-quantum/perfume1.webp'
import perfume2 from './items-quantum/perfume2.jpeg'
import watch1 from './items-quantum/watch1.jpg'
import sunglasses1 from './items-quantum/LEISURE_SOCIETY_Best_Luxury_Eyewear_Brands_FAVR.jpg'
import sunglasses2 from './items-quantum/Maybach_Best_Luxury_Sunglasses_Brands_FAVR2.jpg'
import earrings1 from './items-quantum/earings1.webp'
import earrings from './items-quantum/earings.webp'

const products = [
  {
    id: 1,
    name: "Aurora Chronograph Watch",
    price: 1290,
    image: watch1,
    rating: 4.9,
    reviews: 312,
    category: 'watches',
    description: "Swiss-made automatic movement with sapphire crystal and hand-finished indices.",
    colors: ['gray-900', 'amber-700'],
    badge: "New",
    favorite: true
  },
  {
    id: 2,
    name: "Maison Signature Handbag",
    price: 1840,
    image: handbag1,
    rating: 4.8,
    reviews: 210,
    category: 'handbags',
    description: "Full-grain leather with brushed brass hardware and suede-lined interior.",
    colors: ['rose-300', 'gray-900'],
    favorite: true
  },
  {
    id: 3,
    name: "Heritage Leather Wallet",
    price: 260,
    image: wallet1,
    rating: 4.7,
    reviews: 156,
    category: 'wallets',
    description: "Compact bifold crafted from Italian veg-tan leather with RFID lining.",
    colors: ['amber-700', 'stone-100'],
    favorite: false
  },
  {
    id: 4,
    name: "Galleria Card Holder",
    price: 190,
    image: wallet3,
    rating: 4.6,
    reviews: 98,
    category: 'wallets',
    description: "Slim profile card holder with hand-painted edges and microfibre lining.",
    colors: ['gray-900', 'rose-300'],
    favorite: true
  },
  {
    id: 5,
    name: "Ciel Parfum – 50ml",
    price: 180,
    image: perfume1,
    rating: 4.7,
    reviews: 245,
    category: 'fragrances',
    description: "Notes of bergamot, jasmine, and cedarwood for a refined evening scent.",
    colors: ['stone-100'],
    badge: "Editor's Pick",
    favorite: false
  },
  {
    id: 6,
    name: "Noir Eau de Parfum – 100ml",
    price: 240,
    image: perfume2,
    rating: 4.8,
    reviews: 301,
    category: 'fragrances',
    description: "Velvet amber and smoked vanilla balanced with black tea and musk.",
    colors: ['gray-900'],
    favorite: true
  },
  {
    id: 7,
    name: "Catwalk Sunglasses",
    price: 520,
    image: sunglasses1,
    rating: 4.6,
    reviews: 87,
    category: 'eyewear',
    description: "Hand-polished acetate frames with anti-glare, UV400 gradient lenses.",
    colors: ['gray-900', 'stone-100'],
    favorite: false
  },
  {
    id: 8,
    name: "Maybach Aviator",
    price: 980,
    image: sunglasses2,
    rating: 4.9,
    reviews: 142,
    category: 'eyewear',
    description: "Titanium construction with adaptive nose pads and photochromic lenses.",
    colors: ['amber-700', 'gray-900'],
    badge: "Limited",
    favorite: true
  },
  {
    id: 9,
    name: "Éclat Diamond Earrings",
    price: 2200,
    image: earrings1,
    rating: 4.9,
    reviews: 58,
    category: 'jewelry',
    description: "VVS clarity lab diamonds set in 18k white gold with secure clasps.",
    colors: ['stone-100'],
    favorite: true
  },
  {
    id: 10,
    name: "Aura Pearl Studs",
    price: 450,
    image: earrings,
    rating: 4.5,
    reviews: 73,
    category: 'jewelry',
    description: "AAA-grade freshwater pearls mounted on 14k gold posts.",
    colors: ['stone-100'],
    favorite: false
  },
  {
    id: 11,
    name: "City Tote",
    price: 960,
    image: bag2,
    rating: 4.8,
    reviews: 129,
    category: 'handbags',
    description: "Oversized tote in pebbled leather with reinforced base and inner zip.",
    colors: ['gray-900'],
    favorite: true
  }
]

export default QuantumFullItemStore
