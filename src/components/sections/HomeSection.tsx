import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useVirtualScroll } from '../../store/virtualScroll'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { HERO_RESPONSIVE, TYPE_SCALE, getBreakpointBand, TEXT } from '../../constants'
import HomeWavesBackground from '../background/HomeWavesBackground'
import TallHeightStaticRobot from '../3D/TallHeightStaticRobot'
// Removed local waves background and controls

// Cubic ease-out for smoother fade
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

export default function HomeSection() {
  const [fadeProgress, setFadeProgress] = useState(0) // 0 → 1
  const opacityRef = useRef<HTMLDivElement | null>(null)
  const textRef = useRef<HTMLDivElement | null>(null)
  // Removed local waves state/controls

  useEffect(() => {
    const handleScroll = () => {
      const viewportH = window.innerHeight
      const scrollTop = window.scrollY || document.documentElement.scrollTop

      // Map first 30 % of viewport scroll to progress 0-1
      const raw = Math.min(1, scrollTop / (viewportH * 0.3))
      setFadeProgress(raw)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Tie to virtual scroll if enabled to avoid extra React renders during scroll
  useLayoutEffect(() => {
    const store = useVirtualScroll
    const apply = () => {
      if (!store.getState().enabled) return
      const y = store.getState().y
      const viewportH = window.innerHeight
      const raw = Math.min(1, y / Math.max(1, viewportH * 0.3))
      const eased = 1 - Math.pow(1 - raw, 3)
      const node = opacityRef.current
      if (node) {
        node.style.opacity = String(eased)
      }
      const textNode = textRef.current
      if (textNode) {
        const textOpacity = 1 - eased
        textNode.style.opacity = String(textOpacity)
        textNode.style.transform = `translateY(${eased * 25}px)`
      }
    }
    apply()
    const unsub = store.subscribe(apply)
    return () => unsub()
  }, [])

  // Smooth progress for opacity using cubic easing
  const eased = easeOutCubic(fadeProgress)
  const opacity = 1 - eased // 1 → 0

  // Track breakpoint band so typography and padding react to resize
  const [band, setBand] = useState(() => getBreakpointBand(typeof window !== 'undefined' ? window.innerWidth : 1920))
  useEffect(() => {
    const onResize = () => setBand(getBreakpointBand(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <section
      id="home"
      className="relative min-h-screen text-black"
             style={{ backgroundColor: '#ffffff' }}
    >
      {/* Home waves (crossfade + exclusive with global background) */}
      <HomeWavesBackground />

      {/* Static robot for tall screens (1410px+) - positioned in center of home section */}
      {/* Robot positioning can be adjusted in: src/constants/sections.ts -> TALL_HEIGHT_ROBOT_SETTINGS */}
      <TallHeightStaticRobot />

      {/* Removed overlay tint */}

      <motion.div
        className="min-h-screen flex flex-col items-center justify-start text-center relative z-30"
        ref={textRef}
        style={{
          opacity,
          // Compute responsive top padding in vh so user can adjust via constants
          paddingTop: `${HERO_RESPONSIVE.ptVh[band]}vh`,
          transform: `translateY(${eased * 25}px)`, // subtle downward shift
          willChange: 'opacity, transform'
        }}
        transition={{ duration: 0 }}
      >
        <h1
          className="font-bold tracking-tight"
          style={{ fontSize: TYPE_SCALE.h1[band] }}
        >
          {TEXT.home.title}
        </h1>
        <p
          className="mt-5 font-light text-gray-600"
          style={{ fontSize: TYPE_SCALE.body[band] }}
        >
          {TEXT.home.subtitle}
        </p>
        <div className="mt-10 flex flex-col items-center gap-2 text-gray-500">
          <span className="text-xs sm:text-sm md:text-base">{TEXT.home.scrollPrompt}</span>
          <ChevronDown className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 floaty" />
        </div>
      </motion.div>
      {/* Removed local Leva controls for waves */}
    </section>
  )
}

// HomeWavesMesh moved to HomeWavesBackground
