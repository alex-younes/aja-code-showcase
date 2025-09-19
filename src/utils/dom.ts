// Smooth scroll to element
export const scrollToElement = (elementId: string, offset: number = 0) => {
  const element = document.getElementById(elementId.replace('#', ''))
  if (element) {
    const top = element.offsetTop - offset
    window.scrollTo({
      top,
      behavior: 'smooth',
    })
  }
}

// Check if element is in viewport
export const isInViewport = (element: HTMLElement): boolean => {
  const rect = element.getBoundingClientRect()
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  )
}

// Get scroll progress (0-1)
export const getScrollProgress = (): number => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
  return scrollHeight > 0 ? scrollTop / scrollHeight : 0
}

// Debounce function
export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Throttle function
export const throttle = <T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// Generate random number between min and max
export const randomBetween = (min: number, max: number): number => {
  return Math.random() * (max - min) + min
}

// Generate random color
export const randomColor = (): string => {
  return `#${Math.floor(Math.random() * 16777215).toString(16)}`
}

// Format number with commas
export const formatNumber = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// Check if user prefers reduced motion
export const prefersReducedMotion = (): boolean => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Return the width/height of the fixed stage container that anchors visuals.
// Falls back to window dimensions if the stage isn't mounted yet.
export const getStageSize = (): { width: number; height: number } => {
  const stage = document.getElementById('robot-stage') as HTMLElement | null
  const width = (stage && stage.clientWidth) || window.innerWidth || document.documentElement.clientWidth
  const height = (stage && stage.clientHeight) || window.innerHeight || document.documentElement.clientHeight
  return { width, height }
}