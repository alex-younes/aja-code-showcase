import { Leva } from 'leva'
import { createPortal } from 'react-dom'
import { useControls } from '../../lib/leva'
import { useEffect, useRef, useState } from 'react'
import { debugPerf } from '../../utils/debug'
import { useCameraRefs, useRobotRefs, useUtilityRefs } from '../../utils'
import { BUBBLE_DEFAULTS, BUBBLE2_DEFAULTS, BUBBLE3_DEFAULTS, NARUTO_RUN_DEFAULTS, ANTENNA_DEFAULTS, CLICK_BOX_DEFAULTS, CLICK_BOX_SECTIONS } from '../../constants/ui'
import { SECTION_IDS } from '../../constants'
import { BUBBLES_RESPONSIVE, getBreakpointBand, DOWNSCROLL_DEFAULTS, isMobileLikeScreen, getAboutRobotValues } from '../../constants'
import { ABOUT_DOWNSCROLL_DEFAULTS } from '../../constants/sections'
import { useScrollAnimation, useDebugControls, useManualControls } from '../../hooks'
import { useVirtualSectionLerp } from '../../hooks/useVirtualSectionLerp'
import { useVirtualScroll } from '../../store/virtualScroll'
import { useVirtualScrollBridge } from '../../hooks/useVirtualScrollBridge'
import { useNavigation } from '../../store/navigation'
import { NAVIGATION_TIMING } from '../../constants/navigation'
import { Scene } from './Scene'
import { ControlButtons, DebugUI } from '../ui'

export default function ScrollRobot() {
  const [showLeva, setShowLeva] = useState(false)
  const [showDebug, setShowDebug] = useState(false)
  const [currentSection, setCurrentSection] = useState('home')
  // Blend (0..1) while approaching/leaving About to gradually apply About-specific responsiveness
  const [aboutMix, setAboutMix] = useState(0)
  const [wavesMix, setWavesMix] = useState(0)
  const [servicesMix, setServicesMix] = useState(0)
  const [showBubble, setShowBubble] = useState(true)
  const [bubbleExitOnHide, setBubbleExitOnHide] = useState(false)
  const showBubbleRef = useRef(showBubble)
  useEffect(() => { showBubbleRef.current = showBubble }, [showBubble])
  const hidePendingRef = useRef(false)

  // Navigation state for sidebar
  const { isSidebarOpen } = useNavigation()


  // Create all ref bundles
  const cameraRefs = useCameraRefs()
  const robotRefs = useRobotRefs()
  const utilityRefs = useUtilityRefs()

  // Bubble controls for position, size and text
  const bubbleControls = useControls('Speech Bubble', {
    x: { value: BUBBLE_DEFAULTS.x, min: -5, max: 5, step: 0.01 },
    y: { value: BUBBLE_DEFAULTS.y, min: 0.5, max: 3.0, step: 0.01 },
    z: { value: BUBBLE_DEFAULTS.z, min: -5, max: 5, step: 0.01 },
    width: { value: BUBBLE_DEFAULTS.width, min: 100, max: 600, step: 1 },
    text: { value: BUBBLE_DEFAULTS.text },
    textOffsetX: { value: BUBBLE_DEFAULTS.textOffsetX, min: -200, max: 200, step: 1 },
    textOffsetY: { value: BUBBLE_DEFAULTS.textOffsetY, min: -100, max: 100, step: 1 },
    fontSize: { value: BUBBLE_DEFAULTS.fontSize, min: 8, max: 48, step: 1 }
  })

  // Separate controls for the alternate speech bubble (bubble2.svg)
  const bubbleAltControls = useControls('Speech Bubble 2', {
    x2: { value: BUBBLE2_DEFAULTS.x2, min: -5, max: 5, step: 0.01 },
    y2: { value: BUBBLE2_DEFAULTS.y2, min: 0.5, max: 3.0, step: 0.01 },
    z2: { value: BUBBLE2_DEFAULTS.z2, min: -5, max: 5, step: 0.01 },
    width2: { value: BUBBLE2_DEFAULTS.width2, min: 100, max: 600, step: 1 },
    text2: { value: BUBBLE2_DEFAULTS.text2 },
    text3: { value: BUBBLE2_DEFAULTS.text3 },
    textOffsetX2: { value: BUBBLE2_DEFAULTS.textOffsetX2, min: -200, max: 200, step: 1 },
    textOffsetY2: { value: BUBBLE2_DEFAULTS.textOffsetY2, min: -100, max: 100, step: 1 },
    fontSize2: { value: BUBBLE2_DEFAULTS.fontSize2, min: 8, max: 48, step: 1 }
  })

  const bubbleAlt2Controls = useControls('Speech Bubble 3', {
    x3: { value: BUBBLE3_DEFAULTS.x3, min: -5, max: 5, step: 0.01 },
    y3: { value: BUBBLE3_DEFAULTS.y3, min: 0.5, max: 3.0, step: 0.01 },
    z3: { value: BUBBLE3_DEFAULTS.z3, min: -5, max: 5, step: 0.01 },
    width3: { value: BUBBLE3_DEFAULTS.width3, min: 100, max: 600, step: 1 },
    text4: { value: BUBBLE3_DEFAULTS.text4 },
    text5: { value: BUBBLE3_DEFAULTS.text5 },
    textOffsetX3: { value: BUBBLE3_DEFAULTS.textOffsetX3, min: -200, max: 200, step: 1 },
    textOffsetY3: { value: BUBBLE3_DEFAULTS.textOffsetY3, min: -100, max: 100, step: 1 },
    fontSize3: { value: BUBBLE3_DEFAULTS.fontSize3, min: 8, max: 48, step: 1 }
  })

  // Responsive lock: when true, opening Leva won't override responsive bubble settings
  const { lockBubblesToResponsive } = useControls('Responsive', {
    lockBubblesToResponsive: { value: true, label: 'Lock Bubbles to Responsive' }
  })

  // About Downscroll controls (Leva)
  const aboutToggle = useControls('About Downscroll', {
    enabled: { value: ABOUT_DOWNSCROLL_DEFAULTS.enabled, label: 'Enable About Downscroll' },
    autoDisableOnWaves: { value: ABOUT_DOWNSCROLL_DEFAULTS.autoDisableOnWaves, label: 'Auto-disable on Waves' }
  })

  // Naruto run controls
  const narutoRunControls = useControls('Naruto Run Animation', {
    enabled: { 
      value: NARUTO_RUN_DEFAULTS.enabled, 
      label: '🦾 Enable Arm Animation'
    },
    velocityThreshold: { 
      value: NARUTO_RUN_DEFAULTS.velocityThreshold, 
      min: 0.01, 
      max: 1.0, 
      step: 0.01,
      label: 'Sensitivity (lower = more sensitive)'
    },
    idleDelay: { 
      value: NARUTO_RUN_DEFAULTS.idleDelay, 
      min: 0.0, 
      max: 2.0, 
      step: 0.1,
      label: 'Idle Delay (seconds)'
    },
    armAngleX: { 
      value: NARUTO_RUN_DEFAULTS.armAngleX, 
      min: 0.0, 
      max: 2.0, 
      step: 0.05,
      label: 'Arm Back Angle'
    },
    armAngleZ: { 
      value: NARUTO_RUN_DEFAULTS.armAngleZ, 
      min: 0.0, 
      max: 1.0, 
      step: 0.05,
      label: 'Arm Inward Angle'
    },
    transitionDuration: { 
      value: NARUTO_RUN_DEFAULTS.transitionDuration, 
      min: 0.1, 
      max: 3.0, 
      step: 0.1,
      label: 'Transition Duration'
    },
    lerpSpeed: { 
      value: NARUTO_RUN_DEFAULTS.lerpSpeed, 
      min: 0.01, 
      max: 0.5, 
      step: 0.01,
      label: 'Animation Speed'
    },
    returnLerpSpeed: { 
      value: NARUTO_RUN_DEFAULTS.returnLerpSpeed, 
      min: 0.01, 
      max: 0.5, 
      step: 0.01,
      label: 'Return Speed'
    },
    useEasing: { 
      value: NARUTO_RUN_DEFAULTS.useEasing,
      label: 'Use Smooth Easing'
    },
    easingStrength: { 
      value: NARUTO_RUN_DEFAULTS.easingStrength, 
      min: 0.1, 
      max: 2.0, 
      step: 0.1,
      label: 'Easing Strength'
    }
  })

  // Antenna animation controls  
  const antennaControls = useControls('Antenna Animation', {
    enabled: { 
      value: ANTENNA_DEFAULTS.enabled, 
      label: '📡 Enable Antenna Animation'
    },
    velocityThreshold: { 
      value: ANTENNA_DEFAULTS.velocityThreshold, 
      min: 0.01, 
      max: 1.0, 
      step: 0.01,
      label: 'Sensitivity (lower = more sensitive)'
    },
    idleDelay: { 
      value: ANTENNA_DEFAULTS.idleDelay, 
      min: 0.0, 
      max: 2.0, 
      step: 0.1,
      label: 'Idle Delay (seconds)'
    },
    antennaAngleX: { 
      value: ANTENNA_DEFAULTS.antennaAngleX, 
      min: 0.0, 
      max: 2.0, 
      step: 0.05,
      label: 'Antenna Back Angle'
    },
    antennaAngleY: { 
      value: ANTENNA_DEFAULTS.antennaAngleY, 
      min: 0.0, 
      max: 1.0, 
      step: 0.05,
      label: 'Antenna Side Angle'
    },
    antennaAngleZ: { 
      value: ANTENNA_DEFAULTS.antennaAngleZ, 
      min: -1.0, 
      max: 1.0, 
      step: 0.05,
      label: 'Antenna Twist Angle'
    },
    transitionDuration: { 
      value: ANTENNA_DEFAULTS.transitionDuration, 
      min: 0.1, 
      max: 3.0, 
      step: 0.1,
      label: 'Transition Duration'
    },
    lerpSpeed: { 
      value: ANTENNA_DEFAULTS.lerpSpeed, 
      min: 0.01, 
      max: 0.5, 
      step: 0.01,
      label: 'Animation Speed'
    },
    returnLerpSpeed: { 
      value: ANTENNA_DEFAULTS.returnLerpSpeed, 
      min: 0.01, 
      max: 0.5, 
      step: 0.01,
      label: 'Return Speed'
    },
    useEasing: { 
      value: ANTENNA_DEFAULTS.useEasing,
      label: 'Use Smooth Easing'
    },
    easingStrength: { 
      value: ANTENNA_DEFAULTS.easingStrength, 
      min: 0.1, 
      max: 2.0, 
      step: 0.1,
      label: 'Easing Strength'
    }
  })

  // Camera Downscroll (Leva): move camera down with global virtual progress
  const downscrollCam = useControls('Camera Downscroll', {
    enabled: { value: DOWNSCROLL_DEFAULTS.enabled, label: 'Enable Downscroll Camera' },
    startCamY: { value: DOWNSCROLL_DEFAULTS.startCamY, min: -20, max: 20, step: 0.1, label: 'Start Cam Y' },
    endCamY: { value: DOWNSCROLL_DEFAULTS.endCamY, min: -50, max: 50, step: 0.1, label: 'End Cam Y' },
    startTargetY: { value: DOWNSCROLL_DEFAULTS.startTargetY, min: -20, max: 20, step: 0.1, label: 'Start Look Y' },
    endTargetY: { value: DOWNSCROLL_DEFAULTS.endTargetY, min: -50, max: 50, step: 0.1, label: 'End Look Y' },
    startCamZ: { value: DOWNSCROLL_DEFAULTS.startCamZ, min: 1, max: 50, step: 0.1, label: 'Start Cam Z' },
    endCamZ: { value: DOWNSCROLL_DEFAULTS.endCamZ, min: 1, max: 50, step: 0.1, label: 'End Cam Z' },
    startFov: { value: DOWNSCROLL_DEFAULTS.startFov, min: 20, max: 100, step: 1, label: 'Start FOV' },
    endFov: { value: DOWNSCROLL_DEFAULTS.endFov, min: 20, max: 120, step: 1, label: 'End FOV' },
    smoothing: { value: DOWNSCROLL_DEFAULTS.smoothing, min: 0.01, max: 1, step: 0.01, label: 'Smoothing' },
    activationStartLocal: { value: DOWNSCROLL_DEFAULTS.activationStartLocal, min: 0.0, max: 0.5, step: 0.005, label: 'Activate Start (local)' },
    activationEndLocal: { value: DOWNSCROLL_DEFAULTS.activationEndLocal, min: 0.0, max: 0.5, step: 0.005, label: 'Activate End (local)' },
    deactivateUpLocal: { value: DOWNSCROLL_DEFAULTS.deactivateUpLocal, min: 0.0, max: 0.2, step: 0.005, label: 'Deactivate Up < local' },
    // Robot preset (Services)
    presetYaw: { value: DOWNSCROLL_DEFAULTS.presetYaw, min: -3.14, max: 3.14, step: 0.01, label: 'Robot Yaw' },
    presetPitch: { value: DOWNSCROLL_DEFAULTS.presetPitch, min: -3.14, max: 3.14, step: 0.01, label: 'Robot Pitch' },
    presetRoll: { value: DOWNSCROLL_DEFAULTS.presetRoll, min: -3.14, max: 3.14, step: 0.01, label: 'Robot Roll' },
    presetScale: { value: DOWNSCROLL_DEFAULTS.presetScale, min: 0.2, max: 2.0, step: 0.01, label: 'Robot Scale' },
    presetBaseX: { value: DOWNSCROLL_DEFAULTS.presetBaseX, min: -10, max: 10, step: 0.05, label: 'Robot Base X' },
    presetYBase: { value: DOWNSCROLL_DEFAULTS.presetYBase, min: -10, max: 10, step: 0.05, label: 'Robot Base Y' }
  })

  // Robot click hit-box controls
  const clickBoxControls = useControls('Robot Click Area', {
    override: { value: false, label: 'Override Section Values' },
    x: { value: CLICK_BOX_DEFAULTS.x, min: -5, max: 5, step: 0.01 },
    y: { value: CLICK_BOX_DEFAULTS.y, min: -1, max: 5, step: 0.01 },
    z: { value: CLICK_BOX_DEFAULTS.z, min: -5, max: 5, step: 0.01 },
    width: { value: CLICK_BOX_DEFAULTS.width, min: 50, max: 600, step: 1 },
    height: { value: CLICK_BOX_DEFAULTS.height, min: 50, max: 600, step: 1 },
    outline: { value: CLICK_BOX_DEFAULTS.outline }
  })

  // (Tail controls removed – awaiting external SVG from design)


  // Set up debug tracking
  useEffect(() => {
    utilityRefs.debugOnRef.current = showDebug 
  }, [showDebug, utilityRefs.debugOnRef])

  // Manual controls
  const { manualOverride } = useManualControls(
    {
      targetCamXRef: cameraRefs.targetCamXRef,
      targetCamYRef: cameraRefs.targetCamYRef,
      targetCamZRef: cameraRefs.targetCamZRef,
      targetFovRef: cameraRefs.targetFovRef,
      targetTargetXRef: cameraRefs.targetTargetXRef,
      targetTargetYRef: cameraRefs.targetTargetYRef,
      targetTargetZRef: cameraRefs.targetTargetZRef,
      targetSmoothingRef: cameraRefs.targetSmoothingRef,
      targetYawRef: robotRefs.targetYawRef,
      targetPitchRef: robotRefs.targetPitchRef,
      targetRollRef: robotRefs.targetRollRef,
      targetScaleRef: robotRefs.targetScaleRef,
      targetBaseXRef: robotRefs.targetBaseXRef,
      targetYBaseRef: robotRefs.targetYBaseRef
    },
    {
      camXRef: cameraRefs.camXRef,
      camYRef: cameraRefs.camYRef,
      camZRef: cameraRefs.camZRef,
      fovRef: cameraRefs.fovRef,
      lookXRef: cameraRefs.lookXRef,
      lookYRef: cameraRefs.lookYRef,
      lookZRef: cameraRefs.lookZRef,
      smoothingRef: cameraRefs.smoothingRef,
      yawRef: robotRefs.yawRef,
      pitchRef: robotRefs.pitchRef,
      rollRef: robotRefs.rollRef,
      scaleRef: robotRefs.scaleRef,
      baseXRef: robotRefs.baseXRef,
      yBaseRef: robotRefs.yBaseRef
    }
  )

  // Debug controls and FPS monitoring
  const { fps, scrollControls } = useDebugControls({
    camXRef: cameraRefs.camXRef,
    camYRef: cameraRefs.camYRef,
    camZRef: cameraRefs.camZRef,
    fovRef: cameraRefs.fovRef,
    lookXRef: cameraRefs.lookXRef,
    lookYRef: cameraRefs.lookYRef,
    lookZRef: cameraRefs.lookZRef,
    smoothingRef: cameraRefs.smoothingRef,
    yawRef: robotRefs.yawRef,
    pitchRef: robotRefs.pitchRef,
    rollRef: robotRefs.rollRef,
    scaleRef: robotRefs.scaleRef,
    baseXRef: robotRefs.baseXRef,
    yBaseRef: robotRefs.yBaseRef,
    bobAmpRef: utilityRefs.bobAmpRef,
    bobFreqRef: utilityRefs.bobFreqRef,
    currentSection
  })

  // Scroll animation
  const virtualOn = useVirtualScroll(s => s.enabled)
  const vProgress = useVirtualScroll(s => s.progress)
  // Downscroll request via Leva, and latched state when actually activated under constraints
  const downscrollRequested = downscrollCam.enabled
  const [downscrollLatched, setDownscrollLatched] = useState(false)
  const activationSnapRef = useRef<{
    p0: number
    camX0: number
    camY0: number
    camZ0: number
    lookX0: number
    lookY0: number
    lookZ0: number
    fov0: number
    smoothing0: number
    baseXStart: number
    xOffsetStart: number
  } | null>(null)

  const downscrollActive = downscrollLatched
  const prevBobAmpAtLatchRef = useRef<number | null>(null)
  const lookHoldRef = useRef<boolean>(false)
  const prevYRef = useRef<number>(useVirtualScroll.getState().y)

  // --- About downscroll (small screens) ---
  const [aboutDownscrollLatched, setAboutDownscrollLatched] = useState(false)
  const aboutSnapRef = useRef<{
    p0: number
    camX0: number
    camY0: number
    camZ0: number
    lookX0: number
    lookY0: number
    lookZ0: number
    fov0: number
    smoothing0: number
    baseXStart: number
    xOffsetStart: number
    yaw0: number
  } | null>(null)
  const aboutLookHoldRef = useRef<boolean>(false)
  // Block re-latching About until returning to top of Home
  const [aboutLatchBlocked, setAboutLatchBlocked] = useState(false)
  const aboutLatchBlockedRef = useRef(aboutLatchBlocked)
  useEffect(() => { aboutLatchBlockedRef.current = aboutLatchBlocked }, [aboutLatchBlocked])

  // Helper to compute current section id and local progress within that section (0..1)
  function getCurrentSectionAndLocal(): { id: string; local: number } {
    try {
      const existing = SECTION_IDS.filter(id => document.getElementById(id))
      const els = existing.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[]
      if (els.length === 0) return { id: 'home', local: 0 }
      const store = useVirtualScroll
      const { y, viewportHeight } = store.getState()
      const tops = els.map(el => el.offsetTop)
      const vpH = viewportHeight || window.innerHeight
      // Top-anchored ruler: use top of viewport as the progress anchor
      const viewportTop = y
      let index = 0
      for (let i = 0; i < tops.length - 1; i += 1) {
        if (viewportTop >= tops[i] && viewportTop < tops[i + 1]) { index = i; break }
        if (viewportTop >= tops[tops.length - 1]) { index = Math.max(0, tops.length - 2) }
      }
      const start = tops[index]
      const end = tops[index + 1] ?? (start + vpH)
      const local = Math.max(0, Math.min(1, (viewportTop - start) / Math.max(1, end - start)))
      const id = existing[index] || 'home'
      return { id, local }
    } catch {
      return { id: 'home', local: 0 }
    }
  }

  // Latch downscroll when requested and we've reached the start of Services (robust to fast scroll)
  useEffect(() => {
    if (!virtualOn) return
    if (downscrollLatched) return
    if (!downscrollRequested) return
    const { id, local } = getCurrentSectionAndLocal()
    if (id !== 'services') return
    const start = (downscrollCam.activationStartLocal as number) ?? 0
    if (local < start) return
    const p0 = typeof vProgress === 'number' ? vProgress : 0
    activationSnapRef.current = {
      p0,
      camX0: cameraRefs.camXRef.current,
      camY0: cameraRefs.camYRef.current,
      camZ0: cameraRefs.camZRef.current,
      lookX0: cameraRefs.lookXRef.current,
      lookY0: cameraRefs.lookYRef.current,
      lookZ0: cameraRefs.lookZRef.current,
      fov0: cameraRefs.fovRef.current,
      smoothing0: cameraRefs.smoothingRef.current,
      baseXStart: robotRefs.baseXRef.current || 0,
      xOffsetStart: utilityRefs.xOffsetRef.current || 0
    }
    // Keep current targetY as the frozen world Y driver (no-op removed)
    // Test A: hold lookY for the first frame after activation to test orientation-first hypothesis
    lookHoldRef.current = true
    setDownscrollLatched(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtualOn, vProgress, downscrollRequested, downscrollLatched, downscrollCam.activationStartLocal, downscrollCam.activationEndLocal])

  // Unlatch when user turns toggle off
  useEffect(() => {
    if (!downscrollRequested && downscrollLatched) {
      setDownscrollLatched(false)
      activationSnapRef.current = null
    }
  }, [downscrollRequested, downscrollLatched])

  // Auto-deactivate when scrolling up out of Services section
  useEffect(() => {
    const store = useVirtualScroll
    let prevY = prevYRef.current
    const unsub = store.subscribe(() => {
      const { y } = store.getState()
      const dirUp = y < prevY - 0.1
      prevY = y
      prevYRef.current = y
      if (!downscrollActive) return
      const { id } = getCurrentSectionAndLocal()
      // Unlock ONLY when scrolling up into 'waves' (top boundary of services)
      if (dirUp && id === 'waves') {
        setDownscrollLatched(false)
        activationSnapRef.current = null
      }
    })
    return () => unsub()
  }, [downscrollActive, downscrollCam.deactivateUpLocal])
  
  // Map global progress to camera refs when downscroll mode is active (latched)
  useEffect(() => {
    if (!virtualOn || !downscrollActive) return
    const snap = activationSnapRef.current
    if (!snap) return
    const pNum = typeof vProgress === 'number' ? vProgress : 0
    const pClamped = Math.max(0, Math.min(1, pNum))
    const denom = Math.max(1e-6, 1 - snap.p0)
    const t = Math.max(0, Math.min(1, (pClamped - snap.p0) / denom))
    // Ease: accelerate early drop, then settle
    const te = 1 - Math.pow(1 - t, 3)
    const lerp = (a: number, b: number, t2: number) => a + (b - a) * t2
    // Lock X axes to avoid lateral re-centering, drop straight down on Y
    cameraRefs.camXRef.current = snap.camX0
    cameraRefs.camYRef.current = lerp(snap.camY0, downscrollCam.endCamY, te)
    cameraRefs.camZRef.current = snap.camZ0
    cameraRefs.lookXRef.current = snap.lookX0
    if (lookHoldRef.current) {
      cameraRefs.lookYRef.current = snap.lookY0
      lookHoldRef.current = false
    } else {
      cameraRefs.lookYRef.current = lerp(snap.lookY0, downscrollCam.endTargetY, te)
    }
    cameraRefs.lookZRef.current = snap.lookZ0
    cameraRefs.fovRef.current = snap.fov0
    // Use configured smoothing for direct motion during downscroll
    cameraRefs.smoothingRef.current = Math.max(0.01, Math.min(1, downscrollCam.smoothing as number))
    // Smooth lateral handoff: baseX toward preset, xOffset toward 0
    robotRefs.baseXRef.current = lerp(snap.baseXStart, downscrollCam.presetBaseX as number, te)
    utilityRefs.xOffsetRef.current = lerp(snap.xOffsetStart, 0, te)
  }, [virtualOn, vProgress, downscrollActive, downscrollCam.endCamY, downscrollCam.endTargetY, downscrollCam.smoothing, downscrollCam.presetBaseX, cameraRefs.camXRef, cameraRefs.camYRef, cameraRefs.camZRef, cameraRefs.lookXRef, cameraRefs.lookYRef, cameraRefs.lookZRef, cameraRefs.fovRef, cameraRefs.smoothingRef, robotRefs.baseXRef, utilityRefs.xOffsetRef])

  // Latch About downscroll when entering About on small screens (xxs/xs/sx) OR tall screens (1410px+)
  useEffect(() => {
    if (!virtualOn || aboutDownscrollLatched) return
    if (!aboutToggle.enabled) return
    if (aboutLatchBlockedRef.current) return
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1920
    const vh = typeof window !== 'undefined' ? window.innerHeight : 700
    // Activate About downscroll for small screens OR tall screens (1410px+)
    if (!isMobileLikeScreen(vw, vh)) return
    const { id, local } = getCurrentSectionAndLocal()
    if (id !== 'about') return
    const start = (ABOUT_DOWNSCROLL_DEFAULTS.activationStartLocal as number) ?? 0
    if (local < start) return
    const p0 = typeof vProgress === 'number' ? vProgress : 0
    // Compute a stable About yaw to freeze: base About yaw + responsive About yawOffset
    const vwFreeze = typeof window !== 'undefined' ? (document.getElementById('robot-stage')?.clientWidth || window.innerWidth) : 1920
    const vhFreeze = typeof window !== 'undefined' ? window.innerHeight : 700
    const aboutVals = getAboutRobotValues(vwFreeze, vhFreeze)
    // Freeze to the responsive About yaw offset value (absolute), e.g., -6.3 on xxs/xs/sx
    const freezeYaw = aboutVals.yawOffset || 0

    aboutSnapRef.current = {
      p0,
      camX0: cameraRefs.camXRef.current,
      camY0: cameraRefs.camYRef.current,
      camZ0: cameraRefs.camZRef.current,
      lookX0: cameraRefs.lookXRef.current,
      lookY0: cameraRefs.lookYRef.current,
      lookZ0: cameraRefs.lookZRef.current,
      fov0: cameraRefs.fovRef.current,
      smoothing0: cameraRefs.smoothingRef.current,
      baseXStart: robotRefs.baseXRef.current || 0,
      xOffsetStart: utilityRefs.xOffsetRef.current || 0,
      yaw0: freezeYaw
    }
    // Hold lookY one frame for stability (same pattern as services)
    aboutLookHoldRef.current = true
    setAboutDownscrollLatched(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps  
  }, [virtualOn, vProgress, aboutDownscrollLatched, aboutToggle.enabled])

  // Auto-unlatch About when scrolling UP into Home (top boundary of About) OR when toggle is turned off.
  // If configured, entering Waves may unlatch and block re-latching (can be disabled via defaults).
  useEffect(() => {
    if (!aboutDownscrollLatched) return
    const store = useVirtualScroll
    let prevY = prevYRef.current
    const unsub = store.subscribe(() => {
      const { y } = store.getState()
      const dirUp = y < prevY - 0.1
      prevY = y
      prevYRef.current = y
      if (!aboutDownscrollLatched) return
      // If user disabled via Leva, unlatch immediately
      if (!aboutToggle.enabled) {
        setAboutDownscrollLatched(false)
        aboutSnapRef.current = null
        return
      }
      const { id, local } = getCurrentSectionAndLocal()
      // Optional: unlatch when entering Waves; can be disabled in Leva or defaults
      const autoDisable = (aboutToggle.autoDisableOnWaves as boolean) ?? ABOUT_DOWNSCROLL_DEFAULTS.autoDisableOnWaves
      if (id === 'waves' && autoDisable) {
        setAboutDownscrollLatched(false)
        aboutSnapRef.current = null
        if (!aboutLatchBlockedRef.current) {
          setAboutLatchBlocked(true)
          debugPerf('ABOUT', 'blocked re-latch (entered waves)')
        }
        return
      }
      // Clear block only when at the very top of Home
      if (id === 'home' && local <= 0.02) {
        if (aboutLatchBlockedRef.current) {
          setAboutLatchBlocked(false)
          debugPerf('ABOUT', 're-latch unblocked (top of home)')
        }
      }
      if (dirUp && id === 'home') {
        setAboutDownscrollLatched(false)
        aboutSnapRef.current = null
      }
    })
    return () => unsub()
  }, [aboutDownscrollLatched, aboutToggle.enabled, aboutToggle.autoDisableOnWaves])

  // Map progress to camera only while About downscroll is active (freeze robot lateral position)
  useEffect(() => {
    if (!virtualOn || !aboutDownscrollLatched) return
    const snap = aboutSnapRef.current
    if (!snap) return
    const pNum = typeof vProgress === 'number' ? vProgress : 0
    const pClamped = Math.max(0, Math.min(1, pNum))
    const denom = Math.max(1e-6, 1 - snap.p0)
    const t = Math.max(0, Math.min(1, (pClamped - snap.p0) / denom))
    const te = 1 - Math.pow(1 - t, 3)
    const lerp = (a: number, b: number, t2: number) => a + (b - a) * t2

    // Camera: X/Z and FOV steady; Y and lookY move down
    cameraRefs.camXRef.current = snap.camX0
    cameraRefs.camYRef.current = lerp(snap.camY0, ABOUT_DOWNSCROLL_DEFAULTS.endCamY as number, te)
    cameraRefs.camZRef.current = snap.camZ0
    cameraRefs.lookXRef.current = snap.lookX0
    if (aboutLookHoldRef.current) {
      cameraRefs.lookYRef.current = snap.lookY0
      aboutLookHoldRef.current = false
    } else {
      cameraRefs.lookYRef.current = lerp(snap.lookY0, ABOUT_DOWNSCROLL_DEFAULTS.endTargetY as number, te)
    }
    cameraRefs.lookZRef.current = snap.lookZ0
    cameraRefs.fovRef.current = snap.fov0
    cameraRefs.smoothingRef.current = Math.max(0.01, Math.min(1, ABOUT_DOWNSCROLL_DEFAULTS.smoothing as number))

    // Robot: keep lateral baseX fixed at snapshot, fade out xOffset influence
    robotRefs.baseXRef.current = snap.baseXStart
    utilityRefs.xOffsetRef.current = lerp(snap.xOffsetStart, 0, te)
    // Freeze yaw while About downscroll is active
    robotRefs.yawRef.current = snap.yaw0
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtualOn, vProgress, aboutDownscrollLatched])

  // Always listen: clear About re-latch block when user returns to top of Home
  useEffect(() => {
    const store = useVirtualScroll
    const unsub = store.subscribe(() => {
      const { id, local } = getCurrentSectionAndLocal()
      const y = store.getState().y
      // Consider both local near 0 and absolute Y near 0 to avoid missing due to layout rounding
      if (id === 'home' && (local <= 0.12 || y <= 4) && aboutLatchBlockedRef.current) {
        setAboutLatchBlocked(false)
        debugPerf('ABOUT', 're-latch unblocked (top of home – persistent) local:', local.toFixed(2), 'y:', y.toFixed(2))
      }
    })
    return () => unsub()
  }, [])

  // When downscroll is active, preserve robot settings and disable idle bobbing to avoid "following"
  useEffect(() => {
    if (!virtualOn || !downscrollActive) return
    if (prevBobAmpAtLatchRef.current == null) prevBobAmpAtLatchRef.current = utilityRefs.bobAmpRef.current
    utilityRefs.bobAmpRef.current = 0
    return () => {
      if (prevBobAmpAtLatchRef.current != null) {
        utilityRefs.bobAmpRef.current = prevBobAmpAtLatchRef.current
        prevBobAmpAtLatchRef.current = null
      }
    }
  }, [virtualOn, downscrollActive, utilityRefs.bobAmpRef])
  
  // Handle sidebar effects: lock scroll input and hide bubble
  useEffect(() => {
    if (isSidebarOpen) {
      // Hide bubble immediately when sidebar opens
      if (showBubbleRef.current) {
        debugPerf('BUBBLE', 'hide for sidebar')
        setBubbleExitOnHide(true)
        hidePendingRef.current = true
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setShowBubble(false)
            hidePendingRef.current = false
          })
        })
      }
      
      // Lock scroll input (but keep position stable) when sidebar is open
      useVirtualScroll.getState().setInputLocked(true)
    } else {
      // Unlock scroll input when sidebar closes
      useVirtualScroll.getState().setInputLocked(false)
      
      // Show bubble again when sidebar closes (if at top of page)
      // Add slight delay to let navigation complete if user clicked a nav item
      setTimeout(() => {
        const store = useVirtualScroll.getState()
        if (store.y <= 2) {
          debugPerf('BUBBLE', 'show after sidebar close')
          setShowBubble(true)
          requestAnimationFrame(() => setBubbleExitOnHide(false))
        }
      }, NAVIGATION_TIMING.bubbleShowDelay) // Let navigation settle before checking position
    }
  }, [isSidebarOpen])
  // Always call hooks in the same order to satisfy Rules of Hooks
  useVirtualScrollBridge({
    progressRef: utilityRefs.progressRef,
    targetYRef: utilityRefs.targetYRef,
    xOffsetRef: utilityRefs.xOffsetRef,
    yMax: scrollControls.yMax as number,
    yMin: scrollControls.yMin as number
  }, { enabled: !(virtualOn && (downscrollActive || aboutDownscrollLatched)) && currentSection !== 'services' })
  useScrollAnimation({
    refs: {
      targetYRef: utilityRefs.targetYRef,
      xOffsetRef: utilityRefs.xOffsetRef,
      progressRef: utilityRefs.progressRef,
      camXRef: cameraRefs.camXRef,
      camYRef: cameraRefs.camYRef,
      camZRef: cameraRefs.camZRef,
      fovRef: cameraRefs.fovRef,
      lookXRef: cameraRefs.lookXRef,
      lookYRef: cameraRefs.lookYRef,
      lookZRef: cameraRefs.lookZRef,
      smoothingRef: cameraRefs.smoothingRef,
      yawRef: robotRefs.yawRef,
      pitchRef: robotRefs.pitchRef,
      rollRef: robotRefs.rollRef,
      scaleRef: robotRefs.scaleRef,
      baseXRef: robotRefs.baseXRef,
      yBaseRef: robotRefs.yBaseRef,
      debugOnRef: utilityRefs.debugOnRef,
      debugStateRef: utilityRefs.debugStateRef
    },
    scrollControls,
    manualOverride,
    enabled: !virtualOn,
    setCurrentSection
  })

  // Smooth section-to-section lerp for virtual mode (progress drives blend)
  useVirtualSectionLerp({
    camXRef: cameraRefs.camXRef,
    camYRef: cameraRefs.camYRef,
    camZRef: cameraRefs.camZRef,
    fovRef: cameraRefs.fovRef,
    lookXRef: cameraRefs.lookXRef,
    lookYRef: cameraRefs.lookYRef,
    lookZRef: cameraRefs.lookZRef,
    smoothingRef: cameraRefs.smoothingRef,
    yawRef: robotRefs.yawRef,
    pitchRef: robotRefs.pitchRef,
    rollRef: robotRefs.rollRef,
    scaleRef: robotRefs.scaleRef,
    baseXRef: robotRefs.baseXRef,
    yBaseRef: robotRefs.yBaseRef,
    debugStateRef: utilityRefs.debugStateRef,
    setCurrentSection: (id: string) => setCurrentSection(id),
    setAboutMix: (mix: number) => setAboutMix(mix),
    setWavesMix: (mix: number) => setWavesMix(mix),
    setServicesMix: (mix: number) => setServicesMix(mix)
  }, { enabled: virtualOn && !(downscrollActive || aboutDownscrollLatched), manualOverride })

  // Hide bubble once user scrolls more than 2px from top, with scroll-only exit animation
  // Re-register handler if virtual scroll enabled state changes (mount order safe)
  useEffect(() => {
    const thresholdHide = 2
    const thresholdShow = 1 // hysteresis to avoid flicker near the edge
    const store = useVirtualScroll

    let cleanup: (() => void) | undefined

    if (virtualOn) {
      const apply = () => {
        const y = store.getState().y
        const isVisible = y <= (showBubbleRef.current ? thresholdHide : thresholdShow)
        const wasVisible = showBubbleRef.current
        if (!isVisible && wasVisible && !hidePendingRef.current) {
          debugPerf('BUBBLE', 'schedule hide (virtual)', 'y:', y.toFixed(2))
          setBubbleExitOnHide(true)
          hidePendingRef.current = true
          requestAnimationFrame(() => {
            // Use double-RAF so the element commits with exit props before unmount
            requestAnimationFrame(() => {
              setShowBubble(false)
              hidePendingRef.current = false
            })
          })
        } else if (isVisible && !wasVisible) {
          debugPerf('BUBBLE', 'show (virtual)', 'y:', y.toFixed(2))
          // Keep exit true until after mount to avoid flicker
          setShowBubble(true)
          requestAnimationFrame(() => setBubbleExitOnHide(false))
        }
      }
      apply()
      const unsub = store.subscribe(apply)
      cleanup = () => unsub()
    } else {
      const handle = () => {
        const top = Math.max(
          window.pageYOffset,
          document.documentElement.scrollTop,
          document.body.scrollTop || 0
        )
        const isVisible = top <= (showBubbleRef.current ? thresholdHide : thresholdShow)
        const wasVisible = showBubbleRef.current
        if (!isVisible && wasVisible && !hidePendingRef.current) {
          debugPerf('BUBBLE', 'schedule hide (window)', 'scrollTop:', top)
          setBubbleExitOnHide(true)
          hidePendingRef.current = true
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setShowBubble(false)
              hidePendingRef.current = false
            })
          })
        } else if (isVisible && !wasVisible) {
          debugPerf('BUBBLE', 'show (window)', 'scrollTop:', top)
          setShowBubble(true)
          requestAnimationFrame(() => setBubbleExitOnHide(false))
        }
      }
      handle()
      const onScroll = () => handle()
      window.addEventListener('scroll', onScroll, { passive: true } as EventListenerOptions)
      cleanup = () => window.removeEventListener('scroll', onScroll as unknown as EventListener)
    }

    return () => {
      if (cleanup) cleanup()
    }
  }, [virtualOn])

  const isProduction = process.env.NODE_ENV === 'production'

  return (
    <>
      {!isProduction && (
        <ControlButtons
          showDebug={showDebug}
          showLeva={showLeva}
          onToggleDebug={() => setShowDebug(v => !v)}
          onToggleLeva={() => setShowLeva(v => !v)}
        />
      )}
      
      {(() => {
        // Use Leva values only when the panel is visible AND lock is off
        const useLevaValues = showLeva && !lockBubblesToResponsive

        // Determine responsive bubble presets per breakpoint
        const band = getBreakpointBand(typeof window !== 'undefined' ? (document.getElementById('robot-stage')?.clientWidth || window.innerWidth) : 1920)
        const resp = BUBBLES_RESPONSIVE[band]

        const bubblePosition = [
          useLevaValues ? bubbleControls.x : resp.primary.position[0],
          useLevaValues ? bubbleControls.y : resp.primary.position[1],
          useLevaValues ? bubbleControls.z : resp.primary.position[2],
        ] as [number, number, number]

        const altBubblePosition = [
          useLevaValues ? bubbleAltControls.x2 : resp.alt.position[0],
          useLevaValues ? bubbleAltControls.y2 : resp.alt.position[1],
          useLevaValues ? bubbleAltControls.z2 : resp.alt.position[2],
        ] as [number, number, number]

        const alt2BubblePosition = [
          useLevaValues ? bubbleAlt2Controls.x3 : resp.alt2.position[0],
          useLevaValues ? bubbleAlt2Controls.y3 : resp.alt2.position[1],
          useLevaValues ? bubbleAlt2Controls.z3 : resp.alt2.position[2],
        ] as [number, number, number]

        // Naruto run settings
        const narutoSettings = {
          enabled: useLevaValues ? narutoRunControls.enabled : NARUTO_RUN_DEFAULTS.enabled,
          velocityThreshold: useLevaValues ? narutoRunControls.velocityThreshold : NARUTO_RUN_DEFAULTS.velocityThreshold,
          idleDelay: useLevaValues ? narutoRunControls.idleDelay : NARUTO_RUN_DEFAULTS.idleDelay,
          armAngleX: useLevaValues ? narutoRunControls.armAngleX : NARUTO_RUN_DEFAULTS.armAngleX,
          armAngleZ: useLevaValues ? narutoRunControls.armAngleZ : NARUTO_RUN_DEFAULTS.armAngleZ,
          transitionDuration: useLevaValues ? narutoRunControls.transitionDuration : NARUTO_RUN_DEFAULTS.transitionDuration,
          lerpSpeed: useLevaValues ? narutoRunControls.lerpSpeed : NARUTO_RUN_DEFAULTS.lerpSpeed,
          returnLerpSpeed: useLevaValues ? narutoRunControls.returnLerpSpeed : NARUTO_RUN_DEFAULTS.returnLerpSpeed,
          useEasing: useLevaValues ? narutoRunControls.useEasing : NARUTO_RUN_DEFAULTS.useEasing,
          easingStrength: useLevaValues ? narutoRunControls.easingStrength : NARUTO_RUN_DEFAULTS.easingStrength
        }

        // Antenna animation settings
        const antennaSettings = {
          enabled: useLevaValues ? antennaControls.enabled : ANTENNA_DEFAULTS.enabled,
          velocityThreshold: useLevaValues ? antennaControls.velocityThreshold : ANTENNA_DEFAULTS.velocityThreshold,
          idleDelay: useLevaValues ? antennaControls.idleDelay : ANTENNA_DEFAULTS.idleDelay,
          antennaAngleX: useLevaValues ? antennaControls.antennaAngleX : ANTENNA_DEFAULTS.antennaAngleX,
          antennaAngleY: useLevaValues ? antennaControls.antennaAngleY : ANTENNA_DEFAULTS.antennaAngleY,
          antennaAngleZ: useLevaValues ? antennaControls.antennaAngleZ : ANTENNA_DEFAULTS.antennaAngleZ,
          transitionDuration: useLevaValues ? antennaControls.transitionDuration : ANTENNA_DEFAULTS.transitionDuration,
          lerpSpeed: useLevaValues ? antennaControls.lerpSpeed : ANTENNA_DEFAULTS.lerpSpeed,
          returnLerpSpeed: useLevaValues ? antennaControls.returnLerpSpeed : ANTENNA_DEFAULTS.returnLerpSpeed,
          useEasing: useLevaValues ? antennaControls.useEasing : ANTENNA_DEFAULTS.useEasing,
          easingStrength: useLevaValues ? antennaControls.easingStrength : ANTENNA_DEFAULTS.easingStrength
        }

        // Smooth interpolation for click box based on scroll progress
        let clickBoxSettings = CLICK_BOX_DEFAULTS
        
        if (virtualOn) {
          // Use virtual scroll progress to interpolate between SECTION_IDS like the robot
          const progress = vProgress
          const n = SECTION_IDS.length
          if (n >= 2) {
            const seg = Math.min(Math.max(progress, 0), 1) * (n - 1)
            const index = Math.floor(seg)
            const local = seg - index

            const getClosestDefined = (startIdx: number) => {
              for (let i = startIdx; i >= 0; i -= 1) {
                const id = SECTION_IDS[i]
                if (CLICK_BOX_SECTIONS[id]) return CLICK_BOX_SECTIONS[id]!
              }
              return CLICK_BOX_DEFAULTS
            }

            const cur = getClosestDefined(index)
            const nxt = getClosestDefined(Math.min(index + 1, n - 1))

            clickBoxSettings = {
              x: cur.x + (nxt.x - cur.x) * local,
              y: cur.y + (nxt.y - cur.y) * local,
              z: cur.z + (nxt.z - cur.z) * local,
              width: Math.round(cur.width + (nxt.width - cur.width) * local),
              height: Math.round(cur.height + (nxt.height - cur.height) * local),
              outline: useLevaValues ? clickBoxControls.outline : CLICK_BOX_DEFAULTS.outline
            }
          }
        } else {
          // Fallback to section-based values
          const sectionId = currentSection
          const sec = CLICK_BOX_SECTIONS[sectionId] || CLICK_BOX_DEFAULTS
          clickBoxSettings = {
            x: sec.x,
            y: sec.y,
            z: sec.z,
            width: sec.width,
            height: sec.height,
            outline: useLevaValues ? clickBoxControls.outline : CLICK_BOX_DEFAULTS.outline
          }
        }
        
        // If Leva override is enabled, apply user values; otherwise use section/lerp values
        if (useLevaValues && clickBoxControls.override) {
          clickBoxSettings.x = clickBoxControls.x
          clickBoxSettings.y = clickBoxControls.y
          clickBoxSettings.z = clickBoxControls.z
          clickBoxSettings.width = clickBoxControls.width
          clickBoxSettings.height = clickBoxControls.height
        }

        return (
        <Scene
        targetYRef={utilityRefs.targetYRef}
        aboutMix={aboutMix}
        // Section mixes for additional responsive behavior
        wavesMix={wavesMix}
        servicesMix={servicesMix}
        yawRef={robotRefs.yawRef}
        pitchRef={robotRefs.pitchRef}
        rollRef={robotRefs.rollRef}
        scaleRef={robotRefs.scaleRef}
        yBaseRef={robotRefs.yBaseRef}
        bobAmpRef={utilityRefs.bobAmpRef}
        bobFreqRef={utilityRefs.bobFreqRef}
        targetCamXRef={cameraRefs.targetCamXRef}
        targetCamYRef={cameraRefs.targetCamYRef}
        targetCamZRef={cameraRefs.targetCamZRef}
        targetFovRef={cameraRefs.targetFovRef}
        targetTargetXRef={cameraRefs.targetTargetXRef}
        targetTargetYRef={cameraRefs.targetTargetYRef}
        targetTargetZRef={cameraRefs.targetTargetZRef}
        targetSmoothingRef={cameraRefs.targetSmoothingRef}
        showSpeechBubble={showBubble && !isSidebarOpen}
        bubbleExitOnHide={bubbleExitOnHide}
        bubblePosition={bubblePosition}
        bubbleSvgWidth={useLevaValues ? bubbleControls.width : resp.primary.width}
        bubbleText={useLevaValues ? bubbleControls.text : BUBBLE_DEFAULTS.text}
        bubbleTextOffset={[
          useLevaValues ? bubbleControls.textOffsetX : resp.primary.textOffset[0],
          useLevaValues ? bubbleControls.textOffsetY : resp.primary.textOffset[1],
        ]}
        bubbleFontSize={useLevaValues ? bubbleControls.fontSize : resp.primary.fontSize}
        altBubbleSvgWidth={useLevaValues ? bubbleAltControls.width2 : resp.alt.width}
        altBubbleText={useLevaValues ? bubbleAltControls.text2 : BUBBLE2_DEFAULTS.text2}
        altBubbleText2={useLevaValues ? bubbleAltControls.text3 : BUBBLE2_DEFAULTS.text3}
        altBubbleTextOffset={[
          useLevaValues ? bubbleAltControls.textOffsetX2 : resp.alt.textOffset[0],
          useLevaValues ? bubbleAltControls.textOffsetY2 : resp.alt.textOffset[1],
        ]}
        altBubbleFontSize={useLevaValues ? bubbleAltControls.fontSize2 : resp.alt.fontSize}
        altBubblePosition={altBubblePosition}

        // bubble 3 props
        alt2BubbleSvgWidth={useLevaValues ? bubbleAlt2Controls.width3 : resp.alt2.width}
        alt2BubbleTextA={useLevaValues ? bubbleAlt2Controls.text4 : BUBBLE3_DEFAULTS.text4}
        alt2BubbleTextB={useLevaValues ? bubbleAlt2Controls.text5 : BUBBLE3_DEFAULTS.text5}
        alt2BubbleTextOffset={[
          useLevaValues ? bubbleAlt2Controls.textOffsetX3 : resp.alt2.textOffset[0],
          useLevaValues ? bubbleAlt2Controls.textOffsetY3 : resp.alt2.textOffset[1],
        ]}
        alt2BubbleFontSize={useLevaValues ? bubbleAlt2Controls.fontSize3 : resp.alt2.fontSize}
        alt2BubblePosition={alt2BubblePosition}
        
        // Naruto run settings
        narutoSettings={narutoSettings}
        // Antenna animation settings
        antennaSettings={antennaSettings}
        // Click area settings
        clickBoxSettings={clickBoxSettings}
      />
      )})()}
      
      {!isProduction && createPortal(
        <DebugUI 
          showDebug={showDebug} 
          fps={fps} 
          currentSection={currentSection}
          debugStateRef={utilityRefs.debugStateRef}
          progressRef={utilityRefs.progressRef}
          camXRef={cameraRefs.camXRef}
          camYRef={cameraRefs.camYRef}
          camZRef={cameraRefs.camZRef}
          fovRef={cameraRefs.fovRef}
          lookXRef={cameraRefs.lookXRef}
          lookYRef={cameraRefs.lookYRef}
          lookZRef={cameraRefs.lookZRef}
          smoothingRef={cameraRefs.smoothingRef}
          yawRef={robotRefs.yawRef}
          pitchRef={robotRefs.pitchRef}
          rollRef={robotRefs.rollRef}
          scaleRef={robotRefs.scaleRef}
          baseXRef={robotRefs.baseXRef}
          yBaseRef={robotRefs.yBaseRef}
          manualOverride={manualOverride}
          aboutMix={aboutMix}
          wavesMix={wavesMix}
          servicesMix={servicesMix}
        />,
        document.body
      )}

      {/* Keep FPS panel off to minimize overhead; toggle separately if needed */}

      {/* Leva panel (portal outside transformed content) */}
      {!isProduction && createPortal(
        <div style={{ position: 'fixed', bottom: 16, left: 16, zIndex: 1000, pointerEvents: 'auto' }}>
          <Leva hidden={!showLeva} hideCopyButton />
        </div>,
        document.body
      )}
    </>
  )
}


