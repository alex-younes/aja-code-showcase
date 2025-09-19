// Animation constants
export const ANIMATION_DURATION = {
  FAST: 0.3,
  NORMAL: 0.5,
  SLOW: 0.8,
  EXTRA_SLOW: 1.2,
} as const

export const EASING = {
  EASE_IN_OUT: [0.4, 0, 0.2, 1],
  EASE_OUT: [0, 0, 0.2, 1],
  EASE_IN: [0.4, 0, 1, 1],
  BOUNCE: [0.68, -0.55, 0.265, 1.55],
} as const

// Three.js constants
export const CAMERA_SETTINGS = {
  DEFAULT_POSITION: [0, 0, 5] as [number, number, number],
  FOV: 75,
  NEAR: 0.1,
  FAR: 1000,
} as const

export const COLORS = {
  PRIMARY: '#4f46e5',
  SECONDARY: '#06b6d4',
  ACCENT: '#f59e0b',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
} as const

// Layout constants
export const BREAKPOINTS = {
  SM: '640px',
  MD: '768px',
  LG: '1024px',
  XL: '1280px',
  '2XL': '1536px',
} as const

export const Z_INDEX = {
  LOADING: 50,
  NAVIGATION: 40,
  MODAL: 30,
  OVERLAY: 20,
  DROPDOWN: 10,
} as const

// Scroll settings
export const SCROLL_SETTINGS = {
  SMOOTH_SCROLL_DURATION: 1.2,
  SMOOTH_SCROLL_LERP: 0.1,
  SCROLL_INDICATOR_DELAY: 3,
} as const

// Navigation
export const NAV_ITEMS = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Services', href: '#services' },
  { name: 'Portfolio', href: '#portfolio' },
  { name: 'Contact', href: '#contact' },
] as const
