// Navigation timing and behavior constants
export const NAVIGATION_TIMING = {
  sidebarCloseDelay: 70, // Delay before virtual scroll navigation (ms)
  sidebarCloseDelayMobile: 140, // Slightly longer delay for mobile drawer close (ms)
  bubbleShowDelay: 250,   // Delay before showing bubble after navigation (ms)
  blurTransitionDuration: 0.05, // Backdrop blur transition speed (s)
  scrollAnimationSpeed: 1, // Virtual scroll speed during navigation (lower = slower, default virtual scroll is ~10)
  navigationTimeout: 7000, // Time to keep slow navigation mode active (ms)
}

// Navigation items configuration
export const NAV_ITEMS = [
  { name: 'HOME', href: '#home' },
  { name: 'ABOUT US', href: '#about' },
  { name: 'SERVICES', href: '#services' },
  { name: 'PROJECTS', href: '#projects' },
  { name: 'CONTACT', href: '#contact' },
] as const

// Virtual scroll navigation mapping
export const NAVIGATION_CONFIG = {
  enableDebugLogs: true, // Set to false to disable navigation console logs
  ensureVirtualScrollEnabled: true, // Always enable virtual scroll when navigating
  unlockScrollInput: true, // Always unlock scroll input when navigating
}
