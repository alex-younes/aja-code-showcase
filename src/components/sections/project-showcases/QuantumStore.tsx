import { useState } from 'react'
import { ShoppingBag, MapPin, ArrowRight, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import QuantumFullItemStore from './QuantumFullItemStore'
import watch1 from './items-quantum/watch1.jpg'
import handbag1 from './items-quantum/handbag1.webp'
import wallet1 from './items-quantum/wallet1.jpg'
import perfume1 from './items-quantum/perfume1.webp'

type QuantumStoreProps = {
  previewScale?: number
  ultraSmall?: boolean
  compactList?: boolean
}

const QuantumStore = ({ ultraSmall = false, compactList = false }: QuantumStoreProps) => {
  const [currentView, setCurrentView] = useState('home')
  const [openCartOnLoad, setOpenCartOnLoad] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null)

  if (currentView === 'browse') {
    return (
      <QuantumFullItemStore 
        onBack={() => { setCurrentView('home'); setOpenCartOnLoad(false) }} 
        initialCartOpen={openCartOnLoad}
        ultraSmall={ultraSmall}
        compactList={compactList}
        initialSelectedProductId={selectedProduct}
      />
    )
  }

  // no-op retained for parity; full item store handles cart

  return (
    <div className={`h-full w-full overflow-y-auto bg-white text-gray-900 quantum-scrollbars`} style={{ fontSize: ultraSmall ? '11px' : undefined }}>
      <style>{`
        .quantum-scrollbars, .quantum-scrollbars * { scrollbar-width: thin; scrollbar-color: #fb7185 transparent; }
        .quantum-scrollbars::-webkit-scrollbar, .quantum-scrollbars *::-webkit-scrollbar { width: 10px; height: 10px; }
        .quantum-scrollbars::-webkit-scrollbar-track, .quantum-scrollbars *::-webkit-scrollbar-track { background: transparent; }
        .quantum-scrollbars::-webkit-scrollbar-thumb, .quantum-scrollbars *::-webkit-scrollbar-thumb { background: linear-gradient(45deg, #fb7185, #ef4444); border-radius: 8px; }
      `}</style>
      {/* Header */}
      <header className={`sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 ${ultraSmall ? 'px-4 py-3' : 'px-6 py-4'} flex items-center justify-between`}
      >
        <div className="flex items-center gap-2">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="text-rose-500">
            <defs>
              <linearGradient id="qg" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
            <path fill="url(#qg)" d="M12 2c5.523 0 10 4.477 10 10 0 1.79-.47 3.47-1.29 4.93l-2.2-1.27A7.98 7.98 0 0 0 20 12a8 8 0 1 0-8 8c1.89 0 3.63-.66 5-1.77v2.54A9.96 9.96 0 0 1 12 22C6.477 22 2 17.523 2 12S6.477 2 12 2Z"/>
            <circle cx="12" cy="12" r="3.5" stroke="url(#qg)" strokeWidth="2" fill="none" />
          </svg>
          <div className={`font-bold ${ultraSmall ? 'text-lg' : 'text-xl'} text-rose-500 tracking-wide`}>QUANTUM</div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 relative"
            onClick={() => { setOpenCartOnLoad(true); setCurrentView('browse') }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center">1</span>
          </button>
        </div>
      </header>

      {/* Product clicks take user to full item store view with selection */}

      {/* Hero */}
      <section className="relative h-[50vh] bg-gradient-to-br from-rose-50 to-rose-100 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1470')] bg-cover bg-center opacity-10"></div>
        <motion.div 
          className="relative h-full flex flex-col justify-center px-6 py-12"
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.6 }}
        >
          <motion.h1 className="text-4xl font-bold mb-4 max-w-xs" initial={{ y: 10, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            Luxury Accessories & Fine Goods
          </motion.h1>
          <motion.p className="text-gray-700 mb-6 max-w-md" initial={{ y: 10, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
            Discover curated watches, handbags, fragrances, eyewear, and jewelry crafted for modern luxury.
          </motion.p>
          <motion.button 
            whileHover={{ scale: 1.04 }} 
            whileTap={{ scale: 0.98 }}
            onClick={() => setCurrentView('browse')}
            className="flex items-center gap-2 bg-rose-500 text-white px-6 py-3 rounded-full hover:bg-rose-600 transition-colors w-fit"
          >
            Browse Products <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
        <div className="absolute bottom-0 right-0 w-40 h-40 bg-rose-500 rounded-full -translate-y-1/2 translate-x-1/2 flex items-center justify-center opacity-30"></div>
      </section>

      {/* Featured Products */}
      <section className="py-10 px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`font-bold ${ultraSmall ? 'text-xl' : 'text-2xl'}`}>Featured Products</h2>
          <button 
            onClick={() => setCurrentView('browse')}
            className="text-rose-500 flex items-center gap-1 text-sm font-medium"
          >
            View all <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {featuredProducts.map((product) => (
            <motion.div 
              key={product.id} 
              className="bg-gray-50 rounded-xl overflow-hidden cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: product.id * 0.05 }}
              whileHover={{ y: -6, boxShadow: '0 12px 24px rgba(0,0,0,0.12)' }}
              onClick={() => { setSelectedProduct(product.id); setCurrentView('browse') }}
            >
              <div className="aspect-square bg-white relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                {product.badge && (
                  <div className="absolute top-2 left-2 bg-rose-500 text-white text-xs px-2 py-1 rounded-full">
                    {product.badge}
                  </div>
                )}
              </div>
              <div className="p-3">
                <div className="text-sm font-medium truncate">{product.name}</div>
                <div className="flex items-center justify-between mt-1">
                  <div className="font-bold text-rose-500">${product.price}</div>
                  <div className="flex items-center text-amber-500">
                    <Star className="fill-amber-500 stroke-amber-500 w-3 h-3 mr-1" />
                    <span className="text-xs">{product.rating}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Our Services */}
      <section className="py-10 px-6 bg-gradient-to-br from-rose-500 to-red-600 text-white">
        <div className="text-center mb-8">
          <h2 className={`font-bold ${ultraSmall ? 'text-xl' : 'text-2xl'} mb-2`}>Premium Services</h2>
          <p className={`${ultraSmall ? 'text-xs' : ''} text-white/80`}>Elevating your experience with concierge-level care</p>
        </div>
        <motion.div className={`bg-white/10 backdrop-blur-md rounded-xl ${ultraSmall ? 'p-3' : 'p-4'} flex items-center gap-4 mb-4`} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          <div className={`${ultraSmall ? 'w-10 h-10' : 'w-12 h-12'} bg-white/20 rounded-full flex items-center justify-center flex-shrink-0`}>
            <div className={`${ultraSmall ? 'w-5 h-5' : 'w-6 h-6'} bg-white rounded-full`}></div>
          </div>
          <div>
            <div className={`${ultraSmall ? 'text-sm' : 'font-medium'}`}>Personal Shopping Concierge</div>
            <div className={`${ultraSmall ? 'text-xs' : 'text-sm'} text-white/70`}>Tailored recommendations for every occasion</div>
          </div>
        </motion.div>
        <motion.div className={`bg-white/10 backdrop-blur-md rounded-xl ${ultraSmall ? 'p-3' : 'p-4'} flex items-center gap-4 mb-4`} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <div className={`${ultraSmall ? 'w-10 h-10' : 'w-12 h-12'} bg-white/20 rounded-full flex items-center justify-center flex-shrink-0`}>
            <div className={`${ultraSmall ? 'w-5 h-5' : 'w-6 h-6'} border-2 border-white rounded-full`}></div>
          </div>
          <div>
            <div className={`${ultraSmall ? 'text-sm' : 'font-medium'}`}>Complimentary Gift Wrapping</div>
            <div className={`${ultraSmall ? 'text-xs' : 'text-sm'} text-white/70`}>Signature packaging on all gifts</div>
          </div>
        </motion.div>
        <motion.div className={`bg-white/10 backdrop-blur-md rounded-xl ${ultraSmall ? 'p-3' : 'p-4'} flex items-center gap-4`} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
          <div className={`${ultraSmall ? 'w-10 h-10' : 'w-12 h-12'} bg-white/20 rounded-full flex items-center justify-center flex-shrink-0`}>
            <div className={`${ultraSmall ? 'w-5 h-5' : 'w-6 h-6'} bg-white/80 rounded`}></div>
          </div>
          <div>
            <div className={`${ultraSmall ? 'text-sm' : 'font-medium'}`}>Care & Warranty</div>
            <div className={`${ultraSmall ? 'text-xs' : 'text-sm'} text-white/70`}>Protection plans and aftercare services</div>
          </div>
        </motion.div>
      </section>

      {/* Store Locations */}
      <section className="py-10 px-6">
        <h2 className="text-2xl font-bold mb-6">Visit Our Stores</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left: Store image (moved from bottom) */}
          <motion.div className="rounded-xl overflow-hidden" initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <img 
              src="https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?q=80&w=2070" 
              alt="Quantum Store Interior" 
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Right: Locations list */}
          <div className="space-y-4">
            {storeLocations.map((location) => (
              <div key={location.id} className="border border-gray-100 rounded-xl p-4 flex items-center">
                <div className={`${ultraSmall ? 'w-14 h-14' : 'w-16 h-16'} bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0 mr-4`}>
                  <MapPin className={`${ultraSmall ? 'w-7 h-7' : 'w-8 h-8'} text-rose-500`} />
                </div>
                <div className="min-w-0">
                  <div className={`${ultraSmall ? 'text-sm' : 'font-medium'}`}>{location.name}</div>
                  <div className={`${ultraSmall ? 'text-xs' : 'text-sm'} text-gray-500 mb-2 break-words`}>{location.address}</div>
                  <div className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded inline-block w-fit">
                    {location.hours}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-white">
        <div className="flex flex-col gap-6">
          <div>
            <div className="font-bold text-xl text-rose-400 mb-4">QUANTUM</div>
            <div className="text-sm text-gray-300 mb-4">
              Luxury accessories and fine goods for the discerning customer.
              <br />Craftsmanship and timeless design.
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <h3 className="font-medium mb-2 text-rose-300 text-sm">Quick Links</h3>
              <ul className="text-sm space-y-1 text-gray-400">
                <li>About Us</li>
                <li>Collections</li>
                <li>Design Services</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium mb-2 text-rose-300 text-sm">Customer Care</h3>
              <ul className="text-sm space-y-1 text-gray-400">
                <li>Shipping & Delivery</li>
                <li>Returns Policy</li>
                <li>Warranty Information</li>
                <li>FAQ</li>
              </ul>
            </div>
          </div>
          
          <div className="text-xs text-gray-500 pt-4 border-t border-gray-800">
            © 2023 Quantum Store. All rights reserved. Privacy Policy | Terms of Service
          </div>
        </div>
      </footer>
    </div>
  )
}

// Sample data
const featuredProducts = [
  {
    id: 1,
    name: "Aurora Chronograph",
    price: 829,
    image: watch1,
    rating: 4.9,
    badge: "New"
  },
  {
    id: 2,
    name: "Maison Signature Handbag",
    price: 1240,
    image: handbag1,
    rating: 4.8
  },
  {
    id: 3,
    name: "Heritage Leather Wallet",
    price: 220,
    image: wallet1,
    rating: 4.7,
    badge: "Editor’s Pick"
  },
  {
    id: 4,
    name: "Ciel Parfum – 50ml",
    price: 180,
    image: perfume1,
    rating: 4.6
  }
]

const storeLocations = [
  {
    id: 1,
    name: "Quantum Flagship Store",
    address: "123 Fifth Avenue, New York, NY 10010",
    hours: "10AM - 9PM Daily"
  },
  {
    id: 2,
    name: "Quantum Design Center",
    address: "456 Rodeo Drive, Beverly Hills, CA 90210",
    hours: "11AM - 8PM Daily"
  }
]

export default QuantumStore