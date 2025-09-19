import React, { useState, useEffect, useRef, type FC } from 'react'
import { ChevronLeft, ChevronRight, Star, Wine, Search, Coffee, Utensils, Leaf } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// Local image assets (Vite-friendly URLs)
const beefTartareImg = new URL('./food_Images/beef-tartare-11.jpg', import.meta.url).href
const rackOfLambImg = new URL('./food_Images/AR-45641-roasted-rack-of-lamb.jpg', import.meta.url).href
const ossoBucoImg = new URL('./food_Images/ossobucco.jpg', import.meta.url).href
const cremeBruleeImg = new URL('./food_Images/Crème_brûlée.jpg', import.meta.url).href
const macaronsImg = new URL('./food_Images/Homemade-Assorted-Macarons-with-Strawberry-Chocolate-and-Mocha-Flavors-800x530.jpg', import.meta.url).href
const parisBrestImg = new URL('./food_Images/Paris-Brest.jpg', import.meta.url).href
const sancerreImg = new URL('./food_Images/Sancerre Henri Bourgeois 2020.jpeg', import.meta.url).href
const coqAuVinImg = new URL('./food_Images/6a01156ed76240970c017ee8c62bc0970d-pi.jpg', import.meta.url).href
const wildMorelImg = new URL('./food_Images/Wild Morel Mushrooms.jpg', import.meta.url).href

type Dish = {
  id: string
  name: string
  description: string
  price: string
  image: string
  tags?: string[]
}

type CategoryKey = 'signature' | 'appetizers' | 'mains' | 'desserts' | 'wines' | 'specials'

type GourmetFullMenuProps = {
  dishes: Record<CategoryKey, Dish[]>
  onBack: () => void
}

const menuCategories: Array<{ id: CategoryKey; name: string; icon: React.ReactNode }> = [
  { id: 'signature', name: 'Signature', icon: <Star size={16} /> },
  { id: 'appetizers', name: 'Appetizers', icon: <Utensils size={16} /> },
  { id: 'mains', name: 'Mains', icon: <Utensils size={16} /> },
  { id: 'desserts', name: 'Desserts', icon: <Coffee size={16} /> },
  { id: 'wines', name: 'Wines', icon: <Wine size={16} /> },
  { id: 'specials', name: 'Seasonal', icon: <Leaf size={16} /> },
]

// Local, rich full-menu dataset used exclusively on the full menu page
const localFullMenu: Record<CategoryKey, Dish[]> = {
  signature: [
    {
      id: 's1',
      name: "Chef's Tasting Experience",
      description: 'A seven-course journey through seasonal flavors',
      price: '€195',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2069&auto=format&fit=crop',
      tags: ["Chef's Selection", 'Tasting Menu', 'Seasonal']
    },
    {
      id: 's2',
      name: 'Caviar & Champagne',
      description: 'Ossetra caviar with traditional accompaniments',
      price: '€120',
      image: 'https://images.unsplash.com/photo-1485963631004-f2f00b1d6606?q=80&w=1475&auto=format&fit=crop',
      tags: ['Luxury', 'Signature']
    },
    {
      id: 's3',
      name: 'Truffle Risotto',
      description: 'Acquerello rice with shaved Alba truffles and aged Parmesan',
      price: '€85',
      image: 'https://images.unsplash.com/photo-1633436375153-d7045cb93e38?q=80&w=2072&auto=format&fit=crop',
      tags: ['Vegetarian', 'Signature']
    },
    {
      id: 's4',
      name: 'Langoustine & Uni',
      description: 'Raw langoustine with sea urchin and caviar emulsion',
      price: '€95',
      image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?q=80&w=2070&auto=format&fit=crop',
      tags: ['Seafood', 'Raw', 'Signature']
    },
    {
      id: 's5',
      name: 'Duck Liver Mousse',
      description: 'Silky mousse with Sauternes gelée and toasted brioche',
      price: '€38',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=2070&auto=format&fit=crop',
      tags: ['Classic French', 'Signature']
    },

  ],
  appetizers: [
    {
      id: 'a1',
      name: 'Foie Gras Terrine',
      description: 'With fig compote and brioche',
      price: '€32',
      image: 'https://images.unsplash.com/photo-1613844237701-8f3664fc2eff?q=80&w=1964&auto=format&fit=crop',
      tags: ['Classic French']
    },
    {
      id: 'a2',
      name: 'Heirloom Tomato Salad',
      description: 'With burrata and aged balsamic',
      price: '€26',
      image: 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?q=80&w=1935&auto=format&fit=crop',
      tags: ['Vegetarian', 'Seasonal']
    },

    {
      id: 'a4',
      name: 'Beef Tartare',
      description: 'Hand-cut beef with traditional garnishes and quail egg',
      price: '€28',
      image: beefTartareImg,
      tags: ['Raw', 'Classic French']
    },

    {
      id: 'a6',
      name: 'Lobster Bisque',
      description: 'Rich lobster soup with cognac and cream',
      price: '€22',
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2070&auto=format&fit=crop',
      tags: ['Seafood', 'Soup']
    },



    {
      id: 'a10',
      name: 'Duck Confit Spring Rolls',
      description: 'Crispy rolls with duck confit and plum sauce',
      price: '€26',
      image: 'https://images.unsplash.com/photo-1504973960431-1c467e159aa4?q=80&w=2070&auto=format&fit=crop',
      tags: ['Duck', 'Fusion']
    }
  ],
  mains: [
    {
      id: 'm1',
      name: 'A5 Wagyu Beef',
      description: 'With bordelaise sauce and seasonal vegetables',
      price: '€95',
      image: 'https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=1931&auto=format&fit=crop',
      tags: ['Premium', 'Beef']
    },
    {
      id: 'm2',
      name: 'Dover Sole Meunière',
      description: 'With brown butter and lemon',
      price: '€68',
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=2070&auto=format&fit=crop',
      tags: ['Seafood', 'Classic French']
    },
    {
      id: 'm3',
      name: 'Rack of Lamb',
      description: 'With herb crust, pommes purée and rosemary jus',
      price: '€72',
      image: rackOfLambImg,
      tags: ['Lamb', 'Classic French']
    },
    {
      id: 'm4',
      name: 'Wild Mushroom Risotto',
      description: 'With black truffle and aged Parmesan',
      price: '€48',
      image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?q=80&w=2070&auto=format&fit=crop',
      tags: ['Vegetarian', 'Gluten-Free']
    },
    {
      id: 'm5',
      name: 'Coq au Vin',
      description: 'Traditional braised chicken in red wine with pearl onions',
      price: '€54',
      image: coqAuVinImg,
      tags: ['Chicken', 'Classic French', 'Traditional']
    },
    {
      id: 'm6',
      name: 'Bouillabaisse Marseillaise',
      description: 'Traditional fish stew with saffron rouille and crusty bread',
      price: '€62',
      image: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?q=80&w=2069&auto=format&fit=crop',
      tags: ['Seafood', 'Traditional', 'Soup']
    },
    {
      id: 'm7',
      name: 'Beef Bourguignon',
      description: 'Slow-braised beef in Burgundy wine with vegetables',
      price: '€58',
      image: 'https://images.unsplash.com/photo-1574484284002-952d92456975?q=80&w=2087&auto=format&fit=crop',
      tags: ['Beef', 'Classic French', 'Braised']
    },
    {
      id: 'm8',
      name: 'John Dory Fillet',
      description: 'Pan-seared with beurre blanc and seasonal vegetables',
      price: '€64',
      image: 'https://images.unsplash.com/photo-1485962398705-ef6a13c41e8f?q=80&w=2087&auto=format&fit=crop',
      tags: ['Seafood', 'Light', 'Gluten-Free']
    },
    {
      id: 'm9',
      name: "Duck Breast à l'Orange",
      description: 'Roasted duck breast with orange glaze and confit leg',
      price: '€66',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2069&auto=format&fit=crop',
      tags: ['Duck', 'Classic French']
    },
    {
      id: 'm10',
      name: 'Veal Osso Buco',
      description: 'Braised veal shank with saffron risotto milanese',
      price: '€76',
      image: ossoBucoImg,
      tags: ['Veal', 'Italian', 'Braised']
    },


  ],
  desserts: [
    {
      id: 'd1',
      name: 'Chocolate Soufflé',
      description: 'With vanilla bean ice cream',
      price: '€22',
      image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=1978&auto=format&fit=crop',
      tags: ['Classic French', 'Hot']
    },
    {
      id: 'd2',
      name: 'Crème Brûlée',
      description: 'Classic vanilla with caramelized sugar',
      price: '€18',
      image: cremeBruleeImg,
      tags: ['Classic French']
    },
    {
      id: 'd3',
      name: 'Tarte Tatin',
      description: 'Caramelized apple tart with Normandy crème fraîche',
      price: '€20',
      image: 'https://images.unsplash.com/photo-1562007908-17c67e878c88?q=80&w=2069&auto=format&fit=crop',
      tags: ['Classic French', 'Seasonal']
    },
    {
      id: 'd4',
      name: 'Cheese Selection',
      description: 'Curated French and European cheeses with accompaniments',
      price: '€28',
      image: 'https://images.unsplash.com/photo-1452195100486-9cc805987862?q=80&w=2069&auto=format&fit=crop',
      tags: ['Cheese', 'Shareable']
    },
    {
      id: 'd5',
      name: 'Mille-feuille',
      description: 'Classic Napoleon with pastry cream and fresh berries',
      price: '€16',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=2089&auto=format&fit=crop',
      tags: ['Classic French', 'Pastry']
    },
    {
      id: 'd6',
      name: 'Lemon Tart',
      description: 'Tangy lemon curd with Italian meringue',
      price: '€17',
      image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=2065&auto=format&fit=crop',
      tags: ['Citrus', 'Tart']
    },
    {
      id: 'd7',
      name: 'Profiteroles',
      description: 'Choux pastry with vanilla ice cream and chocolate sauce',
      price: '€19',
      image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?q=80&w=2128&auto=format&fit=crop',
      tags: ['Classic French', 'Ice Cream']
    },
    {
      id: 'd8',
      name: 'Macarons Assortment',
      description: 'Selection of six artisanal macarons',
      price: '€24',
      image: macaronsImg,
      tags: ['Macarons', 'Assorted']
    },
    {
      id: 'd9',
      name: 'Paris-Brest',
      description: 'Choux ring with praline cream and toasted almonds',
      price: '€21',
      image: parisBrestImg,
      tags: ['Classic French', 'Nuts']
    },
    {
      id: 'd10',
      name: 'Chocolate Fondant',
      description: 'Warm chocolate cake with molten center and gold leaf',
      price: '€23',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=2070&auto=format&fit=crop',
      tags: ['Chocolate', 'Hot', 'Luxury']
    }
  ],
  wines: [

    {
      id: 'w2',
      name: 'Château Margaux 2015',
      description: 'Bordeaux, France - Full-bodied with notes of dark fruits and tobacco',
      price: '€750',
      image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?q=80&w=1974&auto=format&fit=crop',
      tags: ['Red', 'Bordeaux']
    },
    {
      id: 'w3',
      name: 'Montrachet Grand Cru 2018',
      description: 'Burgundy, France - Rich and complex with notes of honey and hazelnut',
      price: '€480',
      image: 'https://images.unsplash.com/photo-1566754436893-98224ee05be4?q=80&w=2070&auto=format&fit=crop',
      tags: ['White', 'Burgundy']
    },



    {
      id: 'w7',
      name: 'Chablis Grand Cru Les Clos 2019',
      description: 'Burgundy, France - Crisp minerality with citrus and oak notes',
      price: '€95',
      image: 'https://images.unsplash.com/photo-1566754436893-98224ee05be4?q=80&w=2070&auto=format&fit=crop',
      tags: ['White', 'Chablis', 'Mineral']
    },

    {
      id: 'w9',
      name: 'Barolo Brunate 2017',
      description: 'Piedmont, Italy - Powerful Nebbiolo with tar and roses',
      price: '€120',
      image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?q=80&w=1974&auto=format&fit=crop',
      tags: ['Red', 'Italian', 'Barolo']
    },
    {
      id: 'w10',
      name: 'Sancerre Henri Bourgeois 2020',
      description: 'Loire Valley, France - Fresh Sauvignon Blanc with gooseberry notes',
      price: '€68',
      image: sancerreImg,
      tags: ['White', 'Loire', 'Sauvignon Blanc']
    },
    {
      id: 'w11',
      name: 'Château Rieussec 2015',
      description: 'Sauternes, France - Golden dessert wine with honeyed richness',
      price: '€145',
      image: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=1915&auto=format&fit=crop',
      tags: ['Dessert Wine', 'Sauternes', 'Sweet']
    },

  ],
  specials: [
    {
      id: 'sp1',
      name: 'White Truffle Pasta',
      description: 'Fresh tagliolini with shaved Alba white truffles',
      price: '€110',
      image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=2070&auto=format&fit=crop',
      tags: ['Seasonal', 'Vegetarian', 'Limited']
    },
    {
      id: 'sp2',
      name: 'Whole Roasted Turbot',
      description: 'For two, with seasonal vegetables and beurre blanc',
      price: '€140',
      image: 'https://images.unsplash.com/photo-1534766555764-ce878a5e3a2b?q=80&w=2070&auto=format&fit=crop',
      tags: ['Seafood', 'For Two']
    },
    {
      id: 'sp3',
      name: 'Seasonal Fruit Soufflé',
      description: 'Light and airy soufflé with the best fruits of the season',
      price: '€24',
      image: 'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?q=80&w=2070&auto=format&fit=crop',
      tags: ['Seasonal', 'Dessert', 'Hot']
    },
    {
      id: 'sp4',
      name: 'Spring Asparagus Menu',
      description: 'Three-course menu celebrating fresh spring asparagus',
      price: '€85',
      image: 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=1200',
      tags: ['Seasonal', 'Spring', 'Menu']
    },
    {
      id: 'sp5',
      name: 'Wild Morel Mushrooms',
      description: 'Sautéed morels with cream sauce and fresh herbs',
      price: '€45',
      image: wildMorelImg,
      tags: ['Seasonal', 'Vegetarian', 'Mushrooms']
    },
    {
      id: 'sp6',
      name: 'Black Cod Miso',
      description: 'Sake-glazed black cod with miso and winter vegetables',
      price: '€75',
      image: 'https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg?auto=compress&cs=tinysrgb&w=1200',
      tags: ['Seafood', 'Asian Fusion', 'Seasonal']
    },
    {
      id: 'sp7',
      name: 'Artisanal Cheese Course',
      description: 'Five rare French cheeses with quince and walnut bread',
      price: '€38',
      image: 'https://images.unsplash.com/photo-1452195100486-9cc805987862?q=80&w=2069&auto=format&fit=crop',
      tags: ['Cheese', 'Artisanal', 'Selection']
    },
    {
      id: 'sp8',
      name: 'Venison Wellington',
      description: 'Wild venison in puff pastry with juniper berry sauce',
      price: '€92',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2069&auto=format&fit=crop',
      tags: ['Game', 'Seasonal', 'Wellington']
    }
  ]
}

const GourmetFullMenu: FC<GourmetFullMenuProps> = ({ dishes, onBack }) => {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('signature')
  const [searchTerm, setSearchTerm] = useState('')
  
  const [isSearching, setIsSearching] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const tabsScrollRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const thumbRef = useRef<HTMLDivElement | null>(null)
  const [showCustomBar, setShowCustomBar] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  
  // Use local rich dataset, overriding any incoming props to ensure full coverage
  const menu: Record<CategoryKey, Dish[]> = { ...dishes, ...localFullMenu }
  
  // Scroll to top when changing categories
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [activeCategory])

  // Custom horizontal scrollbar (no native arrows) for the tabs row
  useEffect(() => {
    const scroller = tabsScrollRef.current
    if (!scroller) return
    const update = () => {
      const total = scroller.scrollWidth
      const view = scroller.clientWidth
      const left = scroller.scrollLeft
      const needsBar = total > view + 1
      setShowCustomBar(needsBar)
      setCanScrollLeft(left > 1)
      setCanScrollRight(left + view < total - 1)
      const track = trackRef.current
      const thumb = thumbRef.current
      if (!needsBar || !track || !thumb) return
      const trackW = track.clientWidth
      if (trackW <= 0) return
      const thumbW = Math.max(24, Math.round((view / total) * trackW))
      const maxLeft = Math.max(1, trackW - thumbW)
      const pxLeft = Math.round((left / Math.max(1, total - view)) * maxLeft)
      thumb.style.width = `${thumbW}px`
      thumb.style.transform = `translateX(${pxLeft}px)`
    }
    update()
    scroller.addEventListener('scroll', update, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(scroller)
    if (trackRef.current) ro?.observe(trackRef.current)
    return () => {
      scroller.removeEventListener('scroll', update as EventListener)
      ro?.disconnect()
    }
  }, [])

  // After the custom bar becomes visible, compute thumb once the track has mounted
  useEffect(() => {
    if (!showCustomBar) return
    const scroller = tabsScrollRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!scroller || !track || !thumb) return
    const compute = () => {
      const total = scroller.scrollWidth
      const view = scroller.clientWidth
      const trackW = track.clientWidth
      if (total <= view || trackW <= 0) return
      const thumbW = Math.max(24, Math.round((view / total) * trackW))
      const maxLeft = Math.max(1, trackW - thumbW)
      const pxLeft = Math.round((scroller.scrollLeft / Math.max(1, total - view)) * maxLeft)
      thumb.style.width = `${thumbW}px`
      thumb.style.transform = `translateX(${pxLeft}px)`
    }
    // Compute on next frame to ensure layout is ready
    requestAnimationFrame(compute)
  }, [showCustomBar])

  // Drag thumb to scroll (pointer events for mouse + touch)
  useEffect(() => {
    const scroller = tabsScrollRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!scroller || !track || !thumb) return

    let startX = 0
    let startLeft = 0
    let maxLeft = 0

    const onPointerMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      const newLeft = Math.max(0, Math.min(maxLeft, startLeft + dx))
      const total = scroller.scrollWidth
      const view = scroller.clientWidth
      const scrollMax = Math.max(1, total - view)
      scroller.scrollLeft = Math.round((newLeft / maxLeft) * scrollMax)
      ev.preventDefault()
    }

    const onPointerUp = () => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
    }

    const onPointerDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return
      startX = ev.clientX
      const style = getComputedStyle(thumb)
      const matrix = new DOMMatrixReadOnly(style.transform)
      startLeft = matrix.m41 || 0
      maxLeft = Math.max(0, track.clientWidth - thumb.clientWidth)
      document.addEventListener('pointermove', onPointerMove)
      document.addEventListener('pointerup', onPointerUp)
      ev.preventDefault()
    }

    thumb.addEventListener('pointerdown', onPointerDown)

    return () => {
      thumb.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
    }
  }, [showCustomBar])

  // Filter dishes based on search term
  const filteredDishes = searchTerm.trim() !== '' 
    ? Object.values(menu).flat().filter(dish => 
        dish.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        dish.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dish.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : []

  return (
    <div ref={containerRef} className="h-full overflow-y-auto overflow-x-hidden bg-black text-white" style={{ fontFamily: "'Playfair Display', 'Times New Roman', Times, serif" }}>
      <style>{`
        @media (max-width: 640px) {
          .gfm-hero-title { font-size: 28px; }
          .gfm-hero-sub { font-size: 13px; }
          .gfm-card-title { font-size: 16px; }
        }
        .tabs-no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .tabs-no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
      {/* Top Bar */}
      <div className="sticky top-0 z-50 py-4 px-4 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto relative flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200 transition-colors group"
            aria-label="Go back"
          >
            <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Restaurant</span>
          </button>
          <h1 className="hidden md:block text-lg font-serif text-white absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">ÉLYSÉE MENU</h1>
          <button 
            onClick={() => setIsSearching(!isSearching)} 
            className="text-amber-300 hover:text-amber-200 transition-colors"
          >
            <Search size={18} />
          </button>
        </div>
      </div>

      <div className="md:hidden px-4 py-2 text-center text-amber-200 text-sm font-serif border-b border-white/10">ÉLYSÉE MENU</div>

      {/* Search Bar */}
      <AnimatePresence>
        {isSearching && (
          <>
            <motion.div
              className="fixed inset-0 z-30 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearching(false)}
            />
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="sticky top-[60px] z-40 bg-black/80 backdrop-blur-md border-b border-white/10 py-3 px-4"
            >
              <div className="max-w-md mx-auto flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search dishes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-full py-1.5 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-amber-300"
                  />
                </div>
                <button
                  onClick={() => setIsSearching(false)}
                  className="px-3 py-1.5 text-xs rounded-md border border-amber-300 text-amber-300 hover:bg-amber-300 hover:text-black transition-colors"
                  aria-label="Close search"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hero Banner */}
      <div className="relative h-64 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop" 
            alt="Elegant dish presentation" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent"></div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="flex items-center justify-center gap-1 mb-4">
            <Star className="text-amber-300" size={16} fill="currentColor" />
            <Star className="text-amber-300" size={16} fill="currentColor" />
            <Star className="text-amber-300" size={16} fill="currentColor" />
          </div>
          <h2 className="font-serif text-4xl md:text-5xl mb-2 text-white gfm-hero-title">Our Culinary Offerings</h2>
          <p className="text-amber-100 max-w-lg gfm-hero-sub">Explore our seasonal menu crafted with precision and passion</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        {searchTerm.trim() !== '' ? (
          <div>
            <h3 className="text-2xl font-serif mb-6 sm:text-3xl">Search Results</h3>
            {filteredDishes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredDishes.map((dish) => (
                  <motion.div 
                    key={dish.id} 
                    className="flex flex-col md:flex-row gap-3 md:gap-4 p-4 rounded-lg hover:bg-white/5 transition-colors"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-40 md:w-28 md:h-20 object-cover rounded-md mb-2 md:mb-0"
                      loading="lazy"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <div className="font-serif text-base sm:text-lg gfm-card-title">{dish.name}</div>
                        <div className="text-amber-300">{dish.price}</div>
                      </div>
                      <p className="text-sm text-gray-400">{dish.description}</p>
                      {dish.tags && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {dish.tags.map((tag) => (
                            <span key={tag} className="text-xs px-2 py-1 bg-white/10 rounded-full text-amber-200">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400">
                No dishes found matching "{searchTerm}"
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Category Tabs with Custom Scrollbar */}
            <div className="relative mb-12 pb-6">
              {/* Expanded touch area that includes scrollbar region */}
              <div 
                ref={tabsScrollRef} 
                className="tabs-no-scrollbar overflow-x-auto overscroll-x-contain py-4 -my-4"
                style={{ 
                  paddingBottom: '2rem', // Extra space for scrollbar area
                  marginBottom: '-1rem' // Adjust margin to maintain layout
                }}
              >
                <div className="flex gap-1 justify-center border-b border-white/20 w-max px-2 mx-auto">
                  {menuCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setActiveCategory(category.id)}
                      className={`px-4 py-3 text-sm uppercase tracking-wider transition-colors flex items-center gap-2 ${
                        activeCategory === category.id
                          ? 'text-amber-300 border-b-2 border-amber-300 -mb-px'
                          : 'text-white hover:text-amber-100'
                      }`}
                    >
                      {category.icon}
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
              {showCustomBar && (
                <>
                  <div ref={trackRef} className="absolute left-6 right-6 bottom-1 h-2 bg-white/10 rounded-full" style={{ touchAction: 'none', cursor: 'pointer' }}>
                    <div
                      ref={thumbRef}
                      className="h-2 bg-amber-500 rounded-full"
                      style={{ width: 32, transform: 'translateX(0px)', touchAction: 'none' }}
                    />
                  </div>
                  {canScrollLeft && (
                    <button
                      type="button"
                      aria-label="Scroll left"
                      onClick={() => tabsScrollRef.current?.scrollBy({ left: -120, behavior: 'smooth' })}
                      className="absolute left-0 bottom-[-3.3px] h-6 w-6 flex items-center justify-center text-amber-300 hover:text-amber-200"
                    >
                      <ChevronLeft size={18} />
                    </button>
                  )}
                  {canScrollRight && (
                    <button
                      type="button"
                      aria-label="Scroll right"
                      onClick={() => tabsScrollRef.current?.scrollBy({ left: 120, behavior: 'smooth' })}
                      className="absolute right-0 bottom-[-3.3px] h-6 w-6 flex items-center justify-center text-amber-300 hover:text-amber-200"
                    >
                      <ChevronRight size={18} />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Category Description */}
            <motion.div 
              className="text-center mb-10"
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeCategory === 'signature' && (
                <div className="max-w-2xl mx-auto">
                  <h3 className="font-serif text-2xl mb-2 text-amber-300">Chef's Signature Collection</h3>
                  <p className="text-gray-400">Our most celebrated dishes, crafted by Chef Antoine Laurent and representing the pinnacle of our culinary philosophy.</p>
                </div>
              )}
              {activeCategory === 'appetizers' && (
                <div className="max-w-2xl mx-auto">
                  <h3 className="font-serif text-2xl mb-2 text-amber-300">First Impressions</h3>
                  <p className="text-gray-400">Begin your culinary journey with our selection of refined starters, designed to awaken the palate.</p>
                </div>
              )}
              {activeCategory === 'mains' && (
                <div className="max-w-2xl mx-auto">
                  <h3 className="font-serif text-2xl mb-2 text-amber-300">Main Compositions</h3>
                  <p className="text-gray-400">Substantial dishes that showcase the finest seasonal ingredients and expert technique.</p>
                </div>
              )}
              {activeCategory === 'desserts' && (
                <div className="max-w-2xl mx-auto">
                  <h3 className="font-serif text-2xl mb-2 text-amber-300">Sweet Finales</h3>
                  <p className="text-gray-400">Indulgent creations from our pastry kitchen to complete your dining experience.</p>
                </div>
              )}
              {activeCategory === 'wines' && (
                <div className="max-w-2xl mx-auto">
                  <h3 className="font-serif text-2xl mb-2 text-amber-300">Wine Selection</h3>
                  <p className="text-gray-400">Curated by our sommelier to perfectly complement your meal, featuring both classic and emerging vintages.</p>
                </div>
              )}
              {activeCategory === 'specials' && (
                <div className="max-w-2xl mx-auto">
                  <h3 className="font-serif text-2xl mb-2 text-amber-300">Seasonal Offerings</h3>
                  <p className="text-gray-400">Limited-time creations that celebrate the best ingredients of the moment.</p>
                </div>
              )}
            </motion.div>

            {/* Dishes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {menu[activeCategory]?.map((dish) => (
                <motion.div 
                  key={dish.id} 
                  className="flex flex-col md:flex-row gap-3 md:gap-4 p-4 rounded-lg hover:bg-white/5 transition-colors"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-40 md:w-28 md:h-20 object-cover rounded-md mb-2 md:mb-0"
                    loading="lazy"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline">
                      <div className="font-serif text-base sm:text-lg gfm-card-title">{dish.name}</div>
                      <div className="text-amber-300">{dish.price}</div>
                    </div>
                    <p className="text-sm text-gray-400">{dish.description}</p>
                    {dish.tags && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {dish.tags.map((tag) => (
                          <span key={tag} className="text-xs px-2 py-1 bg-white/10 rounded-full text-amber-200">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Dish clicks disabled as requested (modal removed) */}

      {/* Footer */}
      <div className="bg-stone-950 py-8 mt-10">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-gray-400 text-sm mb-2">
            Our menu changes seasonally to showcase the finest ingredients
          </p>
          <p className="text-xs text-gray-500">
            For allergen information or special dietary requirements, please speak with our staff
          </p>
        </div>
      </div>
    </div>
  )
}

export default GourmetFullMenu