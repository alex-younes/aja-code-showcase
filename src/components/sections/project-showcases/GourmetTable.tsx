import { useState, useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { 
  Star, 
  ChevronDown, 
  Menu as MenuIcon, 
  X, 
  Calendar, 
  Clock, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Facebook,
  Twitter,
  Wine
} from 'lucide-react'
import GourmetFullMenu from './GourmetFullMenu'

// Local asset for consistency with full menu
const cremeBruleeImg = new URL('./food_Images/Crème_brûlée.jpg', import.meta.url).href

type SectionKey = 'home' | 'menu' | 'reserve' | 'about'
type View = 'main' | 'fullmenu'

const GourmetTable = () => {
  const [activeSection, setActiveSection] = useState<SectionKey>('home')
  const [view, setView] = useState<View>('main')
  const [menuCategory, setMenuCategory] = useState('signature')
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [focusedDish, setFocusedDish] = useState<string | null>(null)
  const tabsScrollRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const thumbRef = useRef<HTMLDivElement | null>(null)
  const [showCustomBar, setShowCustomBar] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const headerRef = useRef<HTMLElement | null>(null)
  const navRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const homeRef = useRef<HTMLElement | null>(null)
  const menuRef = useRef<HTMLElement | null>(null)
  const reserveRef = useRef<HTMLElement | null>(null)
  const aboutRef = useRef<HTMLElement | null>(null)
  
  
  // Handle parallax and animation effects with GSAP
  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current
      const scrollTop = container ? container.scrollTop : window.scrollY
      const headerElement = headerRef.current
      if (headerElement) {
        const parallaxBg = headerElement.querySelector('.parallax-bg') as HTMLElement
        const heroContent = headerElement.querySelector('.hero-content') as HTMLElement
        if (parallaxBg) {
          gsap.to(parallaxBg, { y: scrollTop * 0.4, duration: 0.5, ease: 'power1.out' })
        }
        if (heroContent) {
          gsap.to(heroContent, { y: scrollTop * 0.2, opacity: 1 - scrollTop / 500, duration: 0.5, ease: 'power1.out' })
        }
      }

      // Update activeSection based on visible section
      const sections: Array<{ key: SectionKey; ref: RefObject<HTMLElement | null> }> = [
        { key: 'home', ref: homeRef },
        { key: 'menu', ref: menuRef },
        { key: 'reserve', ref: reserveRef },
        { key: 'about', ref: aboutRef },
      ]
      // No separate fullmenu section on this page anymore

      const containerRect = container?.getBoundingClientRect()
      const headerHeight = navRef.current?.getBoundingClientRect().height ?? 0
      let bestKey: SectionKey = activeSection
      let bestDelta = Number.POSITIVE_INFINITY
      sections.forEach(s => {
        const el = s.ref.current
        if (!el || !containerRect) return
        const rect = el.getBoundingClientRect()
        const delta = Math.abs(rect.top - containerRect.top - headerHeight)
        if (delta < bestDelta) {
          bestDelta = delta
          bestKey = s.key
        }
      })
      if (bestKey !== activeSection) setActiveSection(bestKey)
    }

    const container = containerRef.current
    container?.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => container?.removeEventListener('scroll', handleScroll)
  }, [activeSection])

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

  const scrollToSection = (key: SectionKey) => {
    const container = containerRef.current
    if (!container) return
    const refMap: Record<string, RefObject<HTMLElement | null>> = {
      home: homeRef,
      menu: menuRef,
      reserve: reserveRef,
      about: aboutRef,
    }
    const targetRef = refMap[key]
    const target = targetRef.current
    if (!target) return
    const headerHeight = navRef.current?.getBoundingClientRect().height ?? 0
    // Prefer offsetTop math for nested scroll containers
    const topViaOffset = (target.offsetTop - container.offsetTop) - headerHeight
    const fallbackTop = container.scrollTop + (target.getBoundingClientRect().top - container.getBoundingClientRect().top) - headerHeight
    const top = Number.isFinite(topViaOffset) ? topViaOffset : fallbackTop
    container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }
  
  const menuCategories = [
    { id: 'signature', name: 'Signature' },
    { id: 'appetizers', name: 'Appetizers' },
    { id: 'mains', name: 'Mains' },
    { id: 'desserts', name: 'Desserts' }
  ]
  
  type Dish = { id: string; name: string; description: string; price: string; image: string }
  type CategoryKey = 'signature' | 'appetizers' | 'mains' | 'desserts' | 'wines' | 'specials'
  const dishes: Record<CategoryKey, Dish[]> = {
    signature: [
      {
        id: 's1',
        name: "Chef's Tasting Experience",
        description: "A seven-course journey through seasonal flavors",
        price: "€195",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2069&auto=format&fit=crop"
      },
      {
        id: 's2',
        name: "Caviar & Champagne",
        description: "Ossetra caviar with traditional accompaniments",
        price: "€120",
        image: "https://images.unsplash.com/photo-1485963631004-f2f00b1d6606?q=80&w=1475&auto=format&fit=crop"
      }
    ],
    appetizers: [
      {
        id: 'a1',
        name: "Foie Gras Terrine",
        description: "With fig compote and brioche",
        price: "€32",
        image: "https://images.unsplash.com/photo-1613844237701-8f3664fc2eff?q=80&w=1964&auto=format&fit=crop"
      },
      {
        id: 'a2',
        name: "Heirloom Tomato Salad",
        description: "With burrata and aged balsamic",
        price: "€26",
        image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?q=80&w=1935&auto=format&fit=crop"
      }
    ],
    mains: [
      {
        id: 'm1',
        name: "A5 Wagyu Beef",
        description: "With bordelaise sauce and seasonal vegetables",
        price: "€95",
        image: "https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=1931&auto=format&fit=crop"
      },
      {
        id: 'm2',
        name: "Dover Sole Meunière",
        description: "With brown butter and lemon",
        price: "€68",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=2070&auto=format&fit=crop"
      }
    ],
    desserts: [
      {
        id: 'd1',
        name: "Chocolate Soufflé",
        description: "With vanilla bean ice cream",
        price: "€22",
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=1978&auto=format&fit=crop"
      },
      {
        id: 'd2',
        name: "Crème Brûlée",
        description: "Classic vanilla with caramelized sugar",
        price: "€18",
        image: cremeBruleeImg
      }
    ],
    wines: [],
    specials: []
  }

  if (view === 'fullmenu') {
    return (
      <GourmetFullMenu dishes={dishes} onBack={() => setView('main')} />
    )
  }

  return (
    <div ref={containerRef} className="restaurant-content relative h-full overflow-y-auto overflow-x-hidden bg-black text-white" style={{ fontFamily: "'Playfair Display', 'Times New Roman', Times, serif" }}>
      <style>{`
        @media (max-width: 640px) {
          .gt-hero-title { font-size: 36px; }
          .gt-hero-sub { font-size: 16px; }
          .gt-section-title { font-size: 28px; }
        }
      `}</style>
      {/* Navigation - Simple and Clean (non-fixed to stay within frame) */}
      <div ref={navRef} className="sticky top-0 z-[60] py-4 px-4 bg-black">
        <div className="hidden md:flex items-center gap-8 justify-center">
          {(['Home', 'Menu', 'Reserve', 'About'] as const).map((item) => (
            <button 
              key={item} 
              className={`text-sm uppercase tracking-widest hover:text-amber-300 transition-colors ${
                activeSection === item.toLowerCase() ? 'text-amber-300' : 'text-white'
              }`}
              onClick={() => scrollToSection(item.toLowerCase() as SectionKey)}
            >
              {item}
            </button>
          ))}
        </div>
        
        {/* Mobile Menu Toggle */}
        <div className="md:hidden">
          <button onClick={() => setShowMobileMenu(!showMobileMenu)}>
            {showMobileMenu ? <X size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>
      </div>
      
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div 
            className="absolute inset-0 bg-black z-[70] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex flex-col items-center gap-8">
              {(['Home', 'Menu', 'Reserve', 'About'] as const).map((item) => (
                <motion.button 
                  key={item} 
                  className={`text-2xl uppercase tracking-widest ${
                    activeSection === item.toLowerCase() ? 'text-amber-300' : 'text-white'
                  }`}
                  onClick={() => {
                    scrollToSection(item.toLowerCase() as SectionKey)
                    setShowMobileMenu(false)
                  }}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 * ['Home', 'Menu', 'Reserve', 'About'].indexOf(item) }}
                >
                  {item}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Hero Section with Parallax */}
      <section 
        ref={el => { headerRef.current = el as HTMLElement; homeRef.current = el as HTMLElement }} 
        id="home"
        className="relative h-screen overflow-hidden"
      >
        <div 
          className="parallax-bg absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=2070&auto=format&fit=crop')",
            height: '120%',
            top: '-10%'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        
        <motion.div 
          className="hero-content absolute inset-0 flex flex-col items-center justify-center text-center p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <div className="flex items-center justify-center gap-1 mb-6">
            <Star className="text-amber-300" size={12} fill="currentColor" />
            <Star className="text-amber-300" size={12} fill="currentColor" />
            <Star className="text-amber-300" size={12} fill="currentColor" />
          </div>
          <h1 className="font-serif text-5xl md:text-7xl mb-4 gt-hero-title">ÉLYSÉE</h1>
          <p className="font-light text-xl md:text-2xl text-amber-100 max-w-xl mx-auto mb-8 gt-hero-sub">
            Where culinary artistry meets exceptional ingredients
          </p>
          <motion.button 
            className="px-8 py-3 border border-amber-300 text-amber-300 hover:bg-amber-300 hover:text-black transition-colors uppercase tracking-widest text-sm"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            Reserve a Table
          </motion.button>
        </motion.div>
        
        <motion.div 
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ChevronDown className="text-amber-300" size={32} />
        </motion.div>
      </section>
      
      {/* Menu Section - Simplified and Elegant */}
      <section ref={el => { menuRef.current = el as HTMLElement }} id="menu" className="py-24 bg-black">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-4xl md:text-5xl mb-2 gt-section-title">Featured Dishes</h2>
            <div className="h-px w-16 bg-amber-300 mx-auto"></div>
          </motion.div>
          
          <div className="relative mb-12 pb-6">
            <style>{`
              .tabs-no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
              .tabs-no-scrollbar::-webkit-scrollbar { display: none; }
            `}</style>
            {/* Expanded touch area that includes scrollbar region */}
            <div 
              ref={tabsScrollRef} 
              className="tabs-no-scrollbar overflow-x-auto overscroll-x-contain py-4 -my-4"
              style={{ 
                paddingBottom: '2rem', // Extra space for scrollbar area
                marginBottom: '-1rem' // Adjust margin to maintain layout
              }}
            >
              <div className="flex gap-2 justify-center border-b border-white/20 w-max px-2 mx-auto">
              {menuCategories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setMenuCategory(category.id)}
                  className={`px-6 py-3 text-sm uppercase tracking-wider transition-colors ${
                    menuCategory === category.id 
                      ? 'text-amber-300 border-b-2 border-amber-300 -mb-px' 
                      : 'text-white hover:text-amber-100'
                  }`}
                >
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
                    onPointerDown={() => console.log('DEBUG: thumb pointer down detected')}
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {dishes[menuCategory as keyof typeof dishes].map((dish) => (
              <motion.div 
                key={dish.id}
                className="flex flex-col"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                onHoverStart={() => setFocusedDish(dish.id)}
                onHoverEnd={() => setFocusedDish(null)}
              >
                <div className="aspect-[4/3] overflow-hidden rounded-md mb-6">
                  <motion.img 
                    src={dish.image} 
                    alt={dish.name} 
                    className="w-full h-full object-cover"
                    animate={{ 
                      scale: focusedDish === dish.id ? 1.05 : 1
                    }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-serif text-xl">{dish.name}</h3>
                  <span className="text-amber-300">{dish.price}</span>
                </div>
                <p className="text-gray-400 text-sm">{dish.description}</p>
              </motion.div>
            ))}
          </div>
          
          <motion.div 
            className="text-center mt-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <button onClick={() => setView('fullmenu')} className="flex items-center gap-2 text-amber-300 text-sm uppercase tracking-widest mx-auto">
              <span>Full Menu</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>
      </section>
      
      {/* Reservation Section - Clean and Minimal */}
      <section ref={el => { reserveRef.current = el as HTMLElement }} id="reserve" className="py-24 bg-stone-950 relative">
        <div className="absolute inset-0 opacity-10">
          <img 
            src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=2070&auto=format&fit=crop" 
            alt="" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="relative z-10 max-w-md mx-auto px-6">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-4xl md:text-5xl mb-2">Reserve</h2>
            <div className="h-px w-16 bg-amber-300 mx-auto"></div>
          </motion.div>
          
          <motion.div 
            className="bg-black/40 backdrop-blur-sm p-6 md:p-8 border border-white/10 rounded-md"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
              <div className="flex-1">
                <label className="block text-xs text-gray-400 mb-1">Date</label>
                <div className="relative">
                  <select className="w-full bg-black border border-white/20 rounded-md px-3 md:px-4 pr-10 py-2.5 md:py-3 appearance-none focus:border-amber-300 focus:outline-none transition-colors text-sm md:text-base">
                    <option>Today</option>
                    <option>Tomorrow</option>
                    <option>In 2 Days</option>
                  </select>
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-400 mb-1">Time</label>
                <div className="relative">
                  <select className="w-full bg-black border border-white/20 rounded-md px-3 md:px-4 pr-10 py-2.5 md:py-3 appearance-none focus:border-amber-300 focus:outline-none transition-colors text-sm md:text-base">
                    <option>7:00 PM</option>
                    <option>7:30 PM</option>
                    <option>8:00 PM</option>
                    <option>8:30 PM</option>
                    <option>9:00 PM</option>
                  </select>
                  <Clock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-xs text-gray-400 mb-1">Guests</label>
              <select className="w-full bg-black border border-white/20 rounded-md px-3 md:px-4 py-2.5 md:py-3 appearance-none focus:border-amber-300 focus:outline-none transition-colors text-sm md:text-base">
                {[1, 2, 3, 4, 5, 6].map(num => (
                  <option key={num}>
                    {num} {num === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>
            
            <button className="w-full bg-amber-300 hover:bg-amber-200 text-black py-2.5 md:py-3 uppercase tracking-widest text-xs md:text-sm transition-colors">
              Find a Table
            </button>
            
            <div className="text-center mt-6 text-xs text-gray-400">
              For parties larger than 6, please call <br/>
              <a href="tel:+33123456789" className="text-amber-300">+33 1 23 45 67 89</a>
            </div>
          </motion.div>
        </div>
      </section>
      
      {/* Michelin Stars */}
      <section ref={el => { aboutRef.current = el as HTMLElement }} id="about" className="py-24 bg-black">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="font-serif text-4xl mb-6 gt-section-title">Award Winning Cuisine</h2>
              <div className="flex mb-8">
                <Star className="text-amber-300" size={24} fill="currentColor" />
                <Star className="text-amber-300" size={24} fill="currentColor" />
                <Star className="text-amber-300" size={24} fill="currentColor" />
              </div>
              <p className="text-gray-300 mb-8">
                Since its opening in 1972, Élysée has maintained its place among the world's finest dining establishments, 
                holding three Michelin stars for over a decade and consistently ranking in the World's 50 Best Restaurants list.
              </p>
              <p className="text-gray-300">
                Chef Antoine Laurent leads our culinary team with a philosophy centered on seasonal ingredients, 
                French tradition, and innovative technique.
              </p>
            </motion.div>
            
            <motion.div 
              className="aspect-square relative"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <img 
                src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=1954&auto=format&fit=crop" 
                alt="Chef Antoine Laurent" 
                className="w-full h-full object-cover rounded-md"
              />
              <div className="absolute left-2 right-2 bottom-2 bg-black/80 p-4 rounded-md shadow-xl">
                <div className="text-amber-300 text-sm mb-1">Executive Chef</div>
                <div className="font-serif text-xl">Antoine Laurent</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      
      

      {/* Footer - Simple and Elegant */}
      <footer className="py-16 bg-stone-950">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between gap-12 mb-12">
            <div>
              <h3 className="font-serif text-2xl mb-6">ÉLYSÉE</h3>
              <p className="text-gray-400 max-w-xs">
                15 Avenue Montaigne<br />
                75008 Paris, France<br /><br />
                <a href="tel:+33123456789" className="text-amber-300">+33 1 23 45 67 89</a>
              </p>
            </div>
            
            <div>
              <h4 className="text-sm uppercase tracking-wider mb-6">Hours</h4>
              <p className="text-gray-400">
                Tuesday — Sunday<br />
                Dinner from 7:00 PM<br /><br />
                Closed Mondays
              </p>
            </div>
            
            <div className="flex flex-col">
              <h4 className="text-sm uppercase tracking-wider mb-6">Follow</h4>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-amber-300 transition-colors">
                  <Instagram size={20} />
                </a>
                <a href="#" className="text-gray-400 hover:text-amber-300 transition-colors">
                  <Facebook size={20} />
                </a>
                <a href="#" className="text-gray-400 hover:text-amber-300 transition-colors">
                  <Twitter size={20} />
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-white/10 pt-6 flex justify-between items-center">
            <div className="text-xs text-gray-500">© 2023 Élysée. All rights reserved.</div>
            
            <div className="flex items-center gap-1">
              <Wine size={16} className="text-amber-300" />
              <span className="text-xs">Alcohol served to guests 18+</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default GourmetTable