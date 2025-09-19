import { motion, AnimatePresence } from 'framer-motion'
import { useMemo, useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigation } from '../../store/navigation'
// removed unused imports after centralizing navigation logic
import { SIDEBAR_RESPONSIVE, getBreakpointBand } from '../../constants/responsive'
import { TEXT, THEME_TEXT } from '../../constants'
import { navigateToSection } from '../../utils'


// Use centralized navigation items from constants
const navItems = TEXT.navigation.items

export default function Navigation() {
  const { isSidebarOpen, setSidebarOpen } = useNavigation()
  // Center items: remove HOME; keep CONTACT, and rename display labels as needed
  const centerItems = useMemo(() => (
    navItems
      .filter(item => item.name !== 'HOME')
      .map(item => ({
        ...item,
        // Rename PROJECTS -> SNEEK PEAK (spelling per request), CONTACT -> CONTACTS (display only)
        displayName: item.name === 'PROJECTS' ? 'SNEEK PEAK' : (item.name === 'CONTACT' ? 'CONTACTS' : item.name)
      }))
  ), [])
  
  // Responsive sidebar sizing
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)
  
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  
  const breakpoint = getBreakpointBand(windowWidth)
  const sidebarConfig = SIDEBAR_RESPONSIVE
  
  const handleNavClick = (href: string) => {
    setSidebarOpen(false)
    navigateToSection(href)
  }

  return (
    <>
      {/* Compact Glass Navigation Bar */}
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.8, 0.25, 1] }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 md:py-3">
          <motion.div
            className="hidden md:block pointer-events-auto relative backdrop-blur-xl bg-neutral-900/70 border border-neutral-800/30 rounded-full px-6 py-3 shadow-lg shadow-black/20"
            style={{
              background: 'linear-gradient(135deg, rgba(23,23,23,0.8) 0%, rgba(38,38,38,0.6) 100%)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <div className="relative flex items-center w-full">
              {/* Logo - Left Side (hidden on sm and smaller) */}
              <div className="hidden md:block md:flex-1">
                <motion.div
                  className="relative group cursor-pointer w-fit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleNavClick('#home')}
                >
                  <div className="relative">
                    <h1 className="text-lg md:text-xl font-light tracking-wider text-white">
                      <span className="font-extralight">{THEME_TEXT.navigation.brandA}</span>
                      <span className="font-normal">{THEME_TEXT.navigation.brandJ}</span>
                      <span className="font-light">{THEME_TEXT.navigation.brandA2}</span>
                    </h1>
                    <div className="absolute -bottom-0.5 left-0 h-0.5 w-0 bg-gradient-to-r from-white to-gray-300 transition-all duration-500 group-hover:w-full"></div>
                  </div>
                </motion.div>
              </div>

              {/* Center Navigation Items - hide on sm and smaller */}
              <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2">
                <nav className="hidden md:flex items-center gap-8">
                  {centerItems.map((item, index) => (
                    <motion.button
                      key={item.name}
                      onClick={() => handleNavClick(item.href)}
                      className="relative group text-sm font-medium text-white hover:text-gray-200 transition-colors duration-300"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span className="relative z-10">{(item as { displayName?: string; name: string }).displayName || item.name}</span>
                      <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-white to-gray-300 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center"></div>
                    </motion.button>
                  ))}
                </nav>
              </div>

              {/* Right Side Actions: on sm and smaller show only the mobile menu button */}
              <div className="flex-1 flex items-center justify-end gap-2">
                {/* Learn More Button (opens /learn-more in a new tab) */}
                <motion.button
                  onClick={() => { window.open('/learn-more', '_blank', 'noopener,noreferrer') }}
                  className="hidden md:flex items-center gap-1 px-4 py-2 bg-white text-black rounded-full font-medium text-sm tracking-wide group relative overflow-hidden border border-white/20"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="relative z-10">Learn More</span>
                  <motion.svg 
                    className="relative z-10 w-3 h-3 transition-transform duration-300 group-hover:rotate-45" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor"
                  >
                    <line x1="7" y1="17" x2="17" y2="7" strokeWidth="2" strokeLinecap="round"/>
                    <polyline points="7,7 17,7 17,17" strokeWidth="2" strokeLinecap="round"/>
                  </motion.svg>
                </motion.button>

                {/* Mobile Menu Button (the only visible control on sm and smaller) */}
                <motion.button
                  onClick={() => setSidebarOpen(true)}
                  className="relative group p-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 transition-colors duration-200 hover:bg-white/30 md:hidden will-change-transform"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="relative w-4 h-4 flex flex-col justify-center items-center">
                    <span className="block w-4 h-0.5 bg-white transform-gpu origin-center transition-transform duration-200 group-hover:scale-x-90"></span>
                    <span className="block w-3 h-0.5 bg-white mt-1 transform-gpu origin-center transition-transform duration-200 group-hover:scale-x-110"></span>
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Mobile-only minimal bar: right-aligned menu button inside a dark faded container */}
          <div className="md:hidden pointer-events-auto">
            <div className="flex items-center justify-end px-4 py-2">
              <div className="inline-flex items-center rounded-full bg-neutral-900/70 border border-neutral-800/40 backdrop-blur-md shadow-lg shadow-black/20">
                <motion.button
                  onClick={() => setSidebarOpen(true)}
                  className="relative group p-2 rounded-full transition-colors duration-200 hover:bg-white/10 will-change-transform"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="relative w-5 h-5 flex flex-col justify-center items-center">
                    <span className="block w-5 h-0.5 bg-white transform-gpu origin-center transition-transform duration-200 group-hover:scale-x-95"></span>
                    <span className="block w-4 h-0.5 bg-white mt-1 transform-gpu origin-center transition-transform duration-200 group-hover:scale-x-110"></span>
                  </div>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>



      {/* Mobile Sidebar Menu */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 z-60 md:hidden">
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setSidebarOpen(false)}
            />
            
            {/* Mobile Sidebar */}
            <motion.div
              className="absolute top-0 right-0 h-full bg-white/95 backdrop-blur-2xl shadow-2xl rounded-l-3xl"
              style={{
                width: Math.min(sidebarConfig.widthPx[breakpoint], (windowWidth * sidebarConfig.maxWidthVw[breakpoint]) / 100),
                background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)',
                backdropFilter: 'blur(40px)',
                WebkitBackdropFilter: 'blur(40px)',
              }}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              {/* Close Button */}
              <div className="absolute top-4 right-4">
                <motion.button
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center justify-center bg-gray-100/50 rounded-full text-gray-700 hover:bg-gray-200/50 transition-colors"
                  style={{
                    width: sidebarConfig.closeButtonSizePx[breakpoint],
                    height: sidebarConfig.closeButtonSizePx[breakpoint],
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X style={{ width: sidebarConfig.closeIconSizePx[breakpoint], height: sidebarConfig.closeIconSizePx[breakpoint] }} />
                </motion.button>
              </div>

              {/* Mobile Navigation */}
              <div className="pt-16" style={{ paddingLeft: sidebarConfig.paddingX[breakpoint], paddingRight: sidebarConfig.paddingX[breakpoint] }}>
                <nav className="space-y-2">
                  {centerItems.map((item, index) => (
                    <motion.button
                      key={item.name}
                      onClick={() => handleNavClick(item.href)}
                      className="block w-full text-left text-gray-900 font-medium rounded-full hover:bg-gray-200/60 transition-colors"
                      style={{
                        fontSize: sidebarConfig.itemFontPx[breakpoint],
                        paddingTop: sidebarConfig.itemPaddingY[breakpoint],
                        paddingBottom: sidebarConfig.itemPaddingY[breakpoint],
                        paddingLeft: 16,
                        paddingRight: 16,
                      }}
                      initial={{ x: 50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.1 * index }}
                    >
                      {(item as { displayName?: string; name: string }).displayName || item.name}
                    </motion.button>
                  ))}
                  
                  {/* Contact button in mobile */}
                  <motion.button
                    onClick={() => { window.open('/learn-more', '_blank', 'noopener,noreferrer') }}
                    className="block w-full text-left text-gray-900 font-medium rounded-full hover:bg-gray-200/60 transition-colors"
                    style={{
                      fontSize: sidebarConfig.itemFontPx[breakpoint],
                      paddingTop: sidebarConfig.itemPaddingY[breakpoint],
                      paddingBottom: sidebarConfig.itemPaddingY[breakpoint],
                      paddingLeft: 16,
                      paddingRight: 16,
                    }}
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 * centerItems.length }}
                  >
                    LEARN MORE
                  </motion.button>
                </nav>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
