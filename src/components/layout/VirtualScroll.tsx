import { useEffect, useLayoutEffect, useRef } from 'react'
import { useVirtualScroll } from '../../store/virtualScroll'

interface VirtualScrollProps {
  enabled?: boolean
  children: React.ReactNode
}

export default function VirtualScroll({ enabled = true, children }: VirtualScrollProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const setContainer = useVirtualScroll(s => s.setContainer)
  const setSizes = useVirtualScroll(s => s.setSizes)
  const setEnabled = useVirtualScroll(s => s.setEnabled)
  const scrollBy = useVirtualScroll(s => s.scrollBy)
  const y = useVirtualScroll(s => s.y)
  const tick = useVirtualScroll(s => s.tick)

  useEffect(() => {
    const on = Boolean(enabled)
    setEnabled(on)
    if (on) {
      // Lock window scroll so only our container scrolls virtually
      const prevHtmlOverflow = document.documentElement.style.overflow
      const prevBodyOverflow = document.body.style.overflow
      const prevHtmlHeight = document.documentElement.style.height
      const prevBodyHeight = document.body.style.height
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
      document.documentElement.style.height = '100%'
      document.body.style.height = '100%'
      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow
        document.body.style.overflow = prevBodyOverflow
        document.documentElement.style.height = prevHtmlHeight
        document.body.style.height = prevBodyHeight
      }
    }
  }, [enabled, setEnabled])

  // Measure content/viewport sizes and update store
  useLayoutEffect(() => {
    const el = containerRef.current
    const content = contentRef.current
    if (!el || !content) return
    setContainer(el)

    const ro = new ResizeObserver(() => {
      const contentHeight = content.getBoundingClientRect().height
      const viewportHeight = el.clientHeight
      setSizes(contentHeight, viewportHeight)
    })
    ro.observe(content)
    ro.observe(el)
    return () => ro.disconnect()
  }, [setContainer, setSizes])

  // Wheel/touch listeners -> store targetY; prevent default when enabled
  // Attach to window so events are captured even if a portal overlay (e.g., Canvas) sits on top
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let lastTs = performance.now()
    const lastTouchYRef = { current: null as number | null }
    const lastTouchTsRef = { current: 0 }
    const momentumVelRef = { current: 0 } // px per second
    const momentumActiveRef = { current: false }

    const onWheel = (e: WheelEvent) => {
      if (useVirtualScroll.getState().enabled) {
        e.preventDefault()
        scrollBy(e.deltaY)
        // stop momentum on wheel
        momentumActiveRef.current = false
        momentumVelRef.current = 0
      }
    }
    const onTouchStart = (e: TouchEvent) => {
      if (!useVirtualScroll.getState().enabled) return
      if (e.touches.length === 1) {
        lastTouchYRef.current = e.touches[0].clientY
        lastTouchTsRef.current = performance.now()
        // stop existing momentum when finger touches
        momentumActiveRef.current = false
        momentumVelRef.current = 0
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (!useVirtualScroll.getState().enabled) return
      if (e.touches.length === 1 && lastTouchYRef.current != null) {
        e.preventDefault()
        const y = e.touches[0].clientY
        const dy = y - lastTouchYRef.current
        // Natural scroll: finger up (dy<0) -> scroll down (positive delta)
        scrollBy(-dy)
        // update instantaneous velocity (px/s)
        const now = performance.now()
        const dt = Math.max(1, now - lastTouchTsRef.current) / 1000
        const v = (-dy) / dt
        // simple smoothing
        momentumVelRef.current = v * 0.6 + momentumVelRef.current * 0.4
        lastTouchTsRef.current = now
        lastTouchYRef.current = y
      }
    }
    const onTouchEnd = () => {
      lastTouchYRef.current = null
      // start momentum if velocity is significant
      if (Math.abs(momentumVelRef.current) > 5) {
        momentumActiveRef.current = true
      } else {
        momentumVelRef.current = 0
        momentumActiveRef.current = false
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: false })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })

    let raf = 0
    const loop = () => {
      const now = performance.now()
      const dt = Math.min((now - lastTs) / 1000, 0.05)
      lastTs = now
      // apply momentum by nudging targetY directly with decaying velocity
      if (momentumActiveRef.current && useVirtualScroll.getState().enabled) {
        const v = momentumVelRef.current
        if (Math.abs(v) < 2) {
          momentumVelRef.current = 0
          momentumActiveRef.current = false
        } else {
          // friction (exponential decay)
          const friction = 3.0 // higher = faster stop
          momentumVelRef.current = v * Math.exp(-friction * dt)
          const dy = momentumVelRef.current * dt
          const st = useVirtualScroll.getState()
          st.setTargetY(st.targetY + dy)
        }
      }
      if (useVirtualScroll.getState().enabled) tick(dt)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel as unknown as EventListener)
      window.removeEventListener('touchstart', onTouchStart as unknown as EventListener)
      window.removeEventListener('touchmove', onTouchMove as unknown as EventListener)
      window.removeEventListener('touchend', onTouchEnd as unknown as EventListener)
      window.removeEventListener('touchcancel', onTouchEnd as unknown as EventListener)
    }
  }, [scrollBy, tick])

  // Apply transform to content layer
  useLayoutEffect(() => {
    const content = contentRef.current
    if (content) {
      const dpr = window.devicePixelRatio || 1
      const roundedY = Math.round(y * dpr) / dpr
      content.style.transform = `translate3d(0, ${-roundedY}px, 0)`

      // Update robot-stage CSS mask to cut a hole where the about card is
      try {
        const stage = document.getElementById('robot-stage') as HTMLElement | null
        const card = document.getElementById('about-card') as HTMLElement | null
        if (stage) {
          if (card) {
            const r = card.getBoundingClientRect()
            const w = window.innerWidth
            const h = window.innerHeight
            const dpr = window.devicePixelRatio || 1
            const roundPx = (v: number) => Math.round(v * dpr) / dpr
            const top = Math.max(0, roundPx(r.top))
            const left = Math.max(0, roundPx(r.left))
            const width = Math.max(0, roundPx(r.width))
            const height = Math.max(0, roundPx(r.height))
            const right = Math.max(0, roundPx(w - (r.left + r.width)))
            const bottom = Math.max(0, roundPx(h - (r.top + r.height)))
            // Compute border radii from the card so the mask cutout corners match
            const cs = window.getComputedStyle(card)
            const parseRadius = (v: string) => {
              const num = parseFloat(v)
              return Number.isFinite(num) ? num : 0
            }
            // Note: computed border radius can be space-separated for elliptical values; parseFloat handles the first number
            const rtla = parseRadius(cs.borderTopLeftRadius)
            const rtra = parseRadius(cs.borderTopRightRadius)
            const rbra = parseRadius(cs.borderBottomRightRadius)
            const rbla = parseRadius(cs.borderBottomLeftRadius)
            const maxCorner = Math.min(r.width / 2, r.height / 2)
            const rtl = Math.max(0, Math.min(rtla, maxCorner))
            const rtr = Math.max(0, Math.min(rtra, maxCorner))
            const rbr = Math.max(0, Math.min(rbra, maxCorner))
            const rbl = Math.max(0, Math.min(rbla, maxCorner))

            // Base strips mask (top/left/right/bottom)
            const layers: string[] = [
              `linear-gradient(#000,#000) left top / 100% ${top}px no-repeat`,
              `linear-gradient(#000,#000) left top / ${left}px ${h}px no-repeat`,
              `linear-gradient(#000,#000) right top / ${right}px ${h}px no-repeat`,
              `linear-gradient(#000,#000) left bottom / 100% ${bottom}px no-repeat`
            ]

            // Add corner fills using radial gradients restricted to r x r tiles at each corner
            // This trims the square hole into a rounded one without covering the entire center
            const aa = 1 // anti-aliasing cushion to avoid subpixel seams
            if (rtl > 0) {
              const tile = rtl + aa
              layers.push(
                `radial-gradient(circle at 100% 100%, transparent ${rtl}px, #000 ${rtl + aa}px)` +
                ` left ${left - aa}px top ${top - aa}px / ${tile}px ${tile}px no-repeat`
              )
            }
            if (rtr > 0) {
              const tile = rtr + aa
              layers.push(
                `radial-gradient(circle at 0% 100%, transparent ${rtr}px, #000 ${rtr + aa}px)` +
                ` left ${left + width - rtr - aa}px top ${top - aa}px / ${tile}px ${tile}px no-repeat`
              )
            }
            if (rbr > 0) {
              const tile = rbr + aa
              layers.push(
                `radial-gradient(circle at 0% 0%, transparent ${rbr}px, #000 ${rbr + aa}px)` +
                ` left ${left + width - rbr - aa}px top ${top + height - rbr - aa}px / ${tile}px ${tile}px no-repeat`
              )
            }
            if (rbl > 0) {
              const tile = rbl + aa
              layers.push(
                `radial-gradient(circle at 100% 0%, transparent ${rbl}px, #000 ${rbl + aa}px)` +
                ` left ${left - aa}px top ${top + height - rbl - aa}px / ${tile}px ${tile}px no-repeat`
              )
            }

            const mask = layers.join(',')
            stage.style.webkitMask = mask
            stage.style.mask = mask
          } else {
            stage.style.webkitMask = ''
            stage.style.mask = ''
          }
        }
      } catch {
        // ignore
      }
    }
  }, [y])

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 30,
        overflow: useVirtualScroll.getState().enabled ? 'hidden' : 'auto',
        height: '100vh',
        width: '100vw'
      }}
    >
      <div
        ref={contentRef}
        style={{ willChange: 'transform' }}
      >
        {children}
      </div>
    </div>
  )
}


