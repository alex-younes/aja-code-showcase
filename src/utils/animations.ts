import type { Variants, TargetAndTransition, Transition } from 'framer-motion'
import { ANIMATION_DURATION, EASING } from '../lib/constants'

// Common animation variants
export const fadeInUp: Variants = {
  initial: {
    opacity: 0,
    y: 50,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: EASING.EASE_OUT,
    },
  },
}

export const fadeInDown: Variants = {
  initial: {
    opacity: 0,
    y: -50,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: EASING.EASE_OUT,
    },
  },
}

export const fadeInLeft: Variants = {
  initial: {
    opacity: 0,
    x: -50,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: EASING.EASE_OUT,
    },
  },
}

export const fadeInRight: Variants = {
  initial: {
    opacity: 0,
    x: 50,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: EASING.EASE_OUT,
    },
  },
}

export const scaleIn: Variants = {
  initial: {
    opacity: 0,
    scale: 0.8,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: EASING.EASE_OUT,
    },
  },
}

export const slideInFromBottom: Variants = {
  initial: {
    y: '100%',
    opacity: 0,
  },
  animate: {
    y: 0,
    opacity: 1,
    transition: {
      duration: ANIMATION_DURATION.SLOW,
      ease: EASING.EASE_OUT,
    },
  },
  exit: {
    y: '100%',
    opacity: 0,
    transition: {
      duration: ANIMATION_DURATION.FAST,
      ease: EASING.EASE_IN,
    },
  },
}

export const staggerChildren: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

// Utility functions
export const createStaggerAnimation = (delay: number = 0.1) => ({
  animate: {
    transition: {
      staggerChildren: delay,
    },
  },
})

export const createDelayedAnimation = (delay: number): Variants => {
  const base = fadeInUp
  const baseAnimate = base.animate as TargetAndTransition
  const transition: Transition = { ...(baseAnimate.transition || {}), delay }
  return {
    ...base,
    animate: { ...baseAnimate, transition },
  }
}
