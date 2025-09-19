import { NAVIGATION_TIMING, NAVIGATION_CONFIG } from '../constants/navigation'
import { SECTION_IDS, type SectionId } from '../constants/sections'
import { getBreakpointBand } from '../constants/responsive'
import { useVirtualScroll } from '../store/virtualScroll'

// Pixel-accurate navigation used by both header Navigation and Footer
export function navigateToSection(href: string): void {
  const sectionId = href.replace('#', '')
  const targetEl = document.getElementById(sectionId)

  const vs = useVirtualScroll.getState()
  if (NAVIGATION_CONFIG.ensureVirtualScrollEnabled) {
    vs.setEnabled(true)
  }
  if (NAVIGATION_CONFIG.unlockScrollInput) {
    vs.setInputLocked(false)
  }

  const isMobile = window.matchMedia('(max-width: 767px)').matches
  const closeDelay = isMobile ? NAVIGATION_TIMING.sidebarCloseDelayMobile : NAVIGATION_TIMING.sidebarCloseDelay

  setTimeout(() => {
    // Special case: Home always goes to the absolute top
    if (sectionId === 'home') {
      const maxScroll = Math.max(1, vs.maxScroll)
      const targetY = 0
      const progress = targetY / maxScroll
      vs.setProgressAnimated(progress)
      return
    }

    if (targetEl) {
      // About keeps legacy center-bias on larger widths, but adapts on very small widths
      if (sectionId === 'about') {
        const rect = targetEl.getBoundingClientRect()
        const currentY = vs.y
        const maxScroll = Math.max(1, vs.maxScroll)
        const vpH = (vs.viewportHeight as number | undefined) || window.innerHeight
        const offsetFrac = -0.04
        const desiredCenter = vpH * (0.5 - offsetFrac)
        const currentCenter = rect.top + rect.height / 2
        const delta = currentCenter - desiredCenter
        const bandForAbout = getBreakpointBand(window.innerWidth)
        let extraUpPx = window.innerWidth < 768 ? 12 : 16
        if (bandForAbout === 'sx' || bandForAbout === 'xs' || bandForAbout === 'xxs') {
          const vh = window.innerHeight || (vs.viewportHeight as number | undefined) || 700
          const multiplier = Math.max(1, Math.min(2.2, vh / 500))
          extraUpPx = -Math.round(84 * multiplier)
        }
        const targetY = Math.min(Math.max(currentY + delta - extraUpPx, 0), vs.maxScroll)
        const progress = targetY / maxScroll
        vs.setProgressAnimated(progress)
        return
      }

      // Pixel-accurate: align section heading (or anchor) to a fixed top gap
      const currentY = vs.y
      const maxScroll = Math.max(1, vs.maxScroll)
      const navEl = document.querySelector('nav') as HTMLElement | null
      const navHeight = navEl ? navEl.getBoundingClientRect().height : 64
      const margin = window.innerWidth < 768 ? 12 : 16
      const topGap = navHeight + margin

      const anchor = (targetEl.querySelector('[data-nav-anchor]') as HTMLElement | null)
        || (targetEl.querySelector('h1, h2') as HTMLElement | null)
        || targetEl
      const rect2 = anchor.getBoundingClientRect()
      const delta2 = rect2.top - topGap
      const extraUpPx = window.innerWidth < 768 ? 50 : 90
      const targetY2 = Math.min(Math.max(currentY + delta2 - extraUpPx, 0), vs.maxScroll)
      const progress2 = targetY2 / maxScroll
      vs.setProgressAnimated(progress2)
      return
    }

    // Fallback: use section ordering if element not found
    const index = SECTION_IDS.indexOf(sectionId as SectionId)
    if (index !== -1) {
      const progress = index / Math.max(SECTION_IDS.length - 1, 1)
      vs.setProgressAnimated(progress)
    }
  }, closeDelay)
}


