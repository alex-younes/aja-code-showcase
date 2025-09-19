import { create } from 'zustand'
import { NAVIGATION_TIMING } from '../constants/navigation'

interface VirtualScrollState {
  enabled: boolean
  inputLocked: boolean // New: prevents scroll input but keeps position stable
  isNavigating: boolean // New: enables slower scroll speed for navigation
  navigationStartTime: number // New: tracks when navigation started
  containerEl: HTMLElement | null
  contentHeight: number
  viewportHeight: number
  maxScroll: number
  targetY: number
  y: number
  progress: number
  setEnabled: (v: boolean) => void
  setInputLocked: (locked: boolean) => void // New: lock/unlock scroll input
  setNavigating: (navigating: boolean) => void // New: enable/disable navigation mode
  setContainer: (el: HTMLElement | null) => void
  setSizes: (contentHeight: number, viewportHeight: number) => void
  setTargetY: (y: number) => void
  scrollBy: (deltaY: number) => void
  setYImmediate: (y: number) => void
  setProgress: (p: number) => void
  setProgressAnimated: (p: number) => void // New: animated progress for navigation
  tick: (dt: number) => void
}

export const useVirtualScroll = create<VirtualScrollState>((set, get) => ({
  enabled: false,
  inputLocked: false,
  isNavigating: false,
  navigationStartTime: 0,
  containerEl: null,
  contentHeight: 0,
  viewportHeight: 0,
  maxScroll: 0,
  targetY: 0,
  y: 0,
  progress: 0,

  setEnabled: (v) => set({ enabled: v }),
  setInputLocked: (locked) => set({ inputLocked: locked }),
  setNavigating: (navigating) => set({ 
    isNavigating: navigating, 
    navigationStartTime: navigating ? Date.now() : 0 
  }),
  setContainer: (el) => set({ containerEl: el }),
  setSizes: (contentHeight, viewportHeight) => {
    const maxScroll = Math.max(0, contentHeight - viewportHeight)
    const state = get()
    // Handle NaN values that can break virtual scroll
    const safeTargetY = isNaN(state.targetY) ? 0 : state.targetY
    const safeY = isNaN(state.y) ? 0 : state.y
    const clampedTarget = Math.min(Math.max(safeTargetY, 0), maxScroll)
    const clampedY = Math.min(Math.max(safeY, 0), maxScroll)
    const progress = maxScroll > 0 ? clampedY / maxScroll : 0
    set({ contentHeight, viewportHeight, maxScroll, targetY: clampedTarget, y: clampedY, progress })
  },
  setTargetY: (y) => {
    const { maxScroll } = get()
    const targetY = Math.min(Math.max(y, 0), maxScroll)
    set({ targetY })
  },
  scrollBy: (deltaY) => {
    const { targetY, maxScroll, inputLocked } = get()
    if (inputLocked) return // Ignore scroll input when locked
    const next = Math.min(Math.max(targetY + deltaY, 0), maxScroll)
    set({ targetY: next })
  },
  setYImmediate: (y) => {
    const { maxScroll } = get()
    const clamped = Math.min(Math.max(y, 0), maxScroll)
    const progress = maxScroll > 0 ? clamped / maxScroll : 0
    set({ y: clamped, progress })
  },
  setProgress: (p) => {
    const { maxScroll } = get()
    const clamped = Math.min(Math.max(p, 0), 1)
    set({ targetY: clamped * maxScroll })
  },
  setProgressAnimated: (p) => {
    const { maxScroll } = get()
    const clamped = Math.min(Math.max(p, 0), 1)
    set({ 
      targetY: clamped * maxScroll,
      isNavigating: true,
      navigationStartTime: Date.now()
    })
  },
  tick: (dt) => {
    const { y, targetY, maxScroll, isNavigating, navigationStartTime } = get()
    
    // Handle NaN values that can break virtual scroll
    if (isNaN(y) || isNaN(targetY) || isNaN(dt)) {
      return // Don't update if we have NaN values
    }
    
    // Check if navigation timeout has expired
    if (isNavigating && Date.now() - navigationStartTime > NAVIGATION_TIMING.navigationTimeout) {
      set({ isNavigating: false, navigationStartTime: 0 })
    }
    
    // Use slower speed during navigation, normal speed otherwise
    const baseSpeed = isNavigating ? NAVIGATION_TIMING.scrollAnimationSpeed : 10
    const ease = Math.min(Math.max(dt * baseSpeed, 0.05), 0.3)
    
    const nextY = y + (targetY - y) * ease
    const clamped = Math.min(Math.max(nextY, 0), maxScroll)
    const progress = maxScroll > 0 ? clamped / maxScroll : 0
    
    // Auto-disable navigation mode when close to target
    if (isNavigating && Math.abs(targetY - clamped) < 1) {
      set({ y: clamped, progress, isNavigating: false, navigationStartTime: 0 })
    } else {
      set({ y: clamped, progress })
    }
  }
}))


