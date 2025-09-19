import { useRef } from 'react'
import type { DebugState } from '../types'

// Helper to create initialized refs
export function createRef<T>(initialValue: T) {
  return useRef<T>(initialValue)
}

// Create camera ref bundle
export function useCameraRefs() {
  const targetCamXRef = useRef<number>(0.00)
  const targetCamYRef = useRef<number>(2.69)
  const targetCamZRef = useRef<number>(12.22)
  const targetFovRef = useRef<number>(26.6)
  const targetTargetXRef = useRef<number>(-0.52)
  const targetTargetYRef = useRef<number>(-1.70)
  const targetTargetZRef = useRef<number>(-2.69)
  const targetSmoothingRef = useRef<number>(0.10)
  
  return {
    targetCamXRef,
    targetCamYRef,
    targetCamZRef,
    targetFovRef,
    targetTargetXRef,
    targetTargetYRef,
    targetTargetZRef,
    targetSmoothingRef,
    // Live refs (aliases)
    camXRef: targetCamXRef,
    camYRef: targetCamYRef,
    camZRef: targetCamZRef,
    fovRef: targetFovRef,
    lookXRef: targetTargetXRef,
    lookYRef: targetTargetYRef,
    lookZRef: targetTargetZRef,
    smoothingRef: targetSmoothingRef
  }
}

// Create robot ref bundle
export function useRobotRefs() {
  const targetYawRef = useRef<number>(0.00)
  const targetPitchRef = useRef<number>(-0.09)
  const targetRollRef = useRef<number>(-0.05)
  const targetScaleRef = useRef<number>(0.21)
  const targetBaseXRef = useRef<number>(-0.34)
  const targetYBaseRef = useRef<number>(-0.35)
  
  return {
    targetYawRef,
    targetPitchRef,
    targetRollRef,
    targetScaleRef,
    targetBaseXRef,
    targetYBaseRef,
    // Live refs (aliases)
    yawRef: targetYawRef,
    pitchRef: targetPitchRef,
    rollRef: targetRollRef,
    scaleRef: targetScaleRef,
    baseXRef: targetBaseXRef,
    yBaseRef: targetYBaseRef
  }
}

// Create other utility refs
export function useUtilityRefs() {
  const targetYRef = useRef<number>(0)
  const progressRef = useRef<number>(0)
  const xOffsetRef = useRef<number>(0)
  const debugOnRef = useRef(false)
  const debugStateRef = useRef<DebugState>({
    scrollTop: 0,
    viewportCenter: 0,
    index: 0,
    local: 0,
    progress: 0,
    yMapped: 0,
    sectionId: 'home'
  })

  return {
    targetYRef,
    progressRef,
    xOffsetRef,
    // Idle motion controls
    bobAmpRef: useRef<number>(0.06),
    bobFreqRef: useRef<number>(1.65),
    debugOnRef,
    debugStateRef
  }
}
