import { useEffect, useRef, useState } from 'react'

/**
 * Shimmering highlight overlay for grid backgrounds.
 * - Reveals a bright, glossy highlight on grid lines near the cursor
 * - Uses a masked duplicate of the grid pattern so only lines shimmer
 * - Non-interactive overlay; does not affect layout or pointer events
 */
export default function ShimmerGrid() {
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const [isHovering, setIsHovering] = useState(true)

  // White-stroked grid pattern matching base grid spacing (24px)
  const HIGHLIGHT_GRID =
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2224%22%20height%3D%2224%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221%22%20fill%3D%22none%22%3E%3Cpath%20d%3D%22M0%2024V0H24%22/%3E%3C/svg%3E'

  useEffect(() => {
    const overlayEl = overlayRef.current
    if (!overlayEl) return

    // Use the parent section (assumed positioned) as the coordinate frame
    const container = overlayEl.parentElement as HTMLElement | null
    if (!container) return

    let rafId: number | null = null
    let lastFlush = 0
    const maxFpsMs = 33 // cap at ~30fps to reduce repaint cost
    let lastX = 0
    let lastY = 0
    let lastW = 0
    let lastH = 0

    const updateVars = (x: number, y: number, w: number, h: number) => {
      if (!overlayRef.current) return
      overlayRef.current.style.setProperty('--mx', `${x}px`)
      overlayRef.current.style.setProperty('--my', `${y}px`)

      const centerX = w * 0.5
      const centerY = h * 0.5
      const dx = x - centerX
      const dy = y - centerY
      const distanceFromCenter = Math.sqrt(dx * dx + dy * dy)
      const maxDistance = Math.max(1, Math.min(w, h) * 0.5)
      const normalized = Math.min(distanceFromCenter / maxDistance, 1)
      
      // Additional falloff for top/bottom edges (vertical edges get more reduction)
      const verticalEdgeFactor = Math.abs(dy) / (h * 0.5) // 0 at center, 1 at top/bottom
      const horizontalEdgeFactor = Math.abs(dx) / (w * 0.5) // 0 at center, 1 at left/right
      
      // Apply stronger reduction to vertical edges (top/bottom)
      const edgeReduction = 1 - (verticalEdgeFactor * 0.7 + horizontalEdgeFactor * 0.4)
      
      // Base intensity falls from center→edges, with reduced power at edges
      const BASE = 0.15 // reduced baseline for less visible edges
      let intensity = 1 - normalized
      // Stronger exponent for more dramatic falloff at edges
      intensity = Math.pow(intensity, 1.2)
      intensity = BASE + (1 - BASE) * intensity * edgeReduction
      overlayRef.current.style.setProperty('--intensity', intensity.toFixed(3))

      // Provide minimum alpha values so edges retain color
      const haloA1 = 0.25 + 0.65 * intensity // 0.25–0.9
      const haloA2 = 0.06 + 0.14 * intensity // 0.06–0.2
      const sheenA = 0.10 + 0.25 * intensity // 0.10–0.35
      overlayRef.current.style.setProperty('--haloA1', haloA1.toFixed(3))
      overlayRef.current.style.setProperty('--haloA2', haloA2.toFixed(3))
      overlayRef.current.style.setProperty('--sheenA', sheenA.toFixed(3))
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      lastX = e.clientX - rect.left
      lastY = e.clientY - rect.top
      lastW = rect.width
      lastH = rect.height

      if (rafId == null) {
        rafId = requestAnimationFrame(() => {
          const now = performance.now()
          if (now - lastFlush >= maxFpsMs) {
            updateVars(lastX, lastY, lastW, lastH)
            lastFlush = now
          }
          rafId = null
        })
      }
    }


    const onTouchMove = (e: TouchEvent) => {
      const rect = container.getBoundingClientRect()
      const touch = e.touches[0]
      if (touch) {
        lastX = touch.clientX - rect.left
        lastY = touch.clientY - rect.top
        lastW = rect.width
        lastH = rect.height

        if (rafId == null) {
          rafId = requestAnimationFrame(() => {
            updateVars(lastX, lastY, lastW, lastH)
            rafId = null
          })
        }
      }
    }

    const onEnter = () => {
      setIsHovering(true)
    }

    const onLeave = () => {
      // Hide shimmer completely when leaving
      setIsHovering(false)
    }

    // Initialize to center
    ;(() => {
      const rect = container.getBoundingClientRect()
      updateVars(rect.width * 0.5, rect.height * 0.5, rect.width, rect.height)
    })()

    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('touchmove', onTouchMove, { passive: true })
    container.addEventListener('pointerenter', onEnter, { passive: true })
    container.addEventListener('mouseenter', onEnter, { passive: true })
    container.addEventListener('pointerleave', onLeave, { passive: true })
    container.addEventListener('mouseleave', onLeave, { passive: true })

    return () => {
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('touchmove', onTouchMove)
      container.removeEventListener('pointerenter', onEnter)
      container.removeEventListener('mouseenter', onEnter)
      container.removeEventListener('pointerleave', onLeave)
      container.removeEventListener('mouseleave', onLeave)
      if (rafId != null) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      ref={overlayRef}
      className="pointer-events-none absolute inset-0 z-10"
      style={{
        // Two gradient layers that will be clipped to the grid lines via CSS mask
        // 1) Soft halo radial gradient (distance-based falloff) in blue
        // 2) Subtle anisotropic sheen (directional sparkle) in cyan
        backgroundImage: [
          // Slightly larger radius so the halo has room to fade instead of cutting off
          'radial-gradient(260px 260px at var(--mx, 50%) var(--my, 50%), rgba(59,130,246,var(--haloA1, 0.9)), rgba(59,130,246,var(--haloA2, 0.20)) 45%, rgba(59,130,246,0.00) 65%)',
          'conic-gradient(from 0deg at var(--mx, 50%) var(--my, 50%), rgba(34,211,238,var(--sheenA, 0.35)), rgba(34,211,238,0.00) 90deg, rgba(34,211,238,var(--sheenA, 0.35)) 180deg, rgba(34,211,238,0.00) 270deg, rgba(34,211,238,var(--sheenA, 0.35)))'
        ].join(', '),
        backgroundSize: 'cover, cover',
        // Multiply the sheen by the radial halo to confine the effect to a tighter area
        backgroundBlendMode: 'multiply',
        backgroundRepeat: 'no-repeat, no-repeat',
        // Mask the gradients with the grid pattern so ONLY the lines glimmer
        WebkitMaskImage: `url(${HIGHLIGHT_GRID})`,
        maskImage: `url(${HIGHLIGHT_GRID})`,
        WebkitMaskRepeat: 'repeat',
        maskRepeat: 'repeat',
        WebkitMaskSize: '24px 24px',
        maskSize: '24px 24px',
        WebkitMaskPosition: '0 0',
        maskPosition: '0 0',
        // Use normal blending so blues are visible on white backgrounds
        mixBlendMode: 'normal',
        // Make lines pop slightly; drop-shadow applies to strokes only
        filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.3)) saturate(1.05)',
        // Add a tiny CSS transition so abrupt numeric changes look smoother
        transition: 'opacity 0.3s ease-out',
        opacity: isHovering ? 'calc(0.25 + var(--intensity, 1) * 0.75)' : '0'
      }}
    />
  )
}


