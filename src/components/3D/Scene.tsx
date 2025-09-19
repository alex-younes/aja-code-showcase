import React, { Suspense, memo, useRef, useEffect, useMemo, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Preload, useGLTF, Html } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'

import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { CameraRig } from './CameraRig'
import { SceneLighting } from './SceneLighting'
import { BUBBLE_DEFAULTS, CLICK_BOX_DEFAULTS } from '../../constants/ui'
import { BUBBLES_RESPONSIVE, getBreakpointBand, ABOUT_ROBOT_RESPONSIVE, WAVES_ROBOT_RESPONSIVE, SERVICES_ROBOT_RESPONSIVE, GYRO_DEFAULTS, ROBOT_RESPONSIVE, getInterpolatedResponsiveValue, getHeightBubbleMultipliers, getServicesHeightYMultiplier, isMobileLikeScreen, getAboutRobotValues } from '../../constants'
import { getStageSize } from '../../utils/dom'

// Floating robot with basic transforms driven by refs
interface FloatingProps {
  targetYRef: React.MutableRefObject<number>
  yawRef: React.MutableRefObject<number>
  pitchRef: React.MutableRefObject<number>
  rollRef: React.MutableRefObject<number>
  scaleRef: React.MutableRefObject<number>
  yBaseRef: React.MutableRefObject<number>
  bobAmpRef: React.MutableRefObject<number>
  bobFreqRef: React.MutableRefObject<number>
  aboutMix: number
  showBubble: boolean
  bubblePosition: [number, number, number]
  bubbleSvgWidth: number
  bubbleText: string
  bubbleTextOffset: [number, number]
  bubbleFontSize: number
  // Alternate bubble (bubble2.svg)
  altBubblePosition: [number, number, number]
  altBubbleSvgWidth: number
  altBubbleText: string
  altBubbleText2: string
  altBubbleTextOffset: [number, number]
  altBubbleFontSize: number
  // Bubble 5 svg variant
  alt2BubblePosition: [number, number, number]
  alt2BubbleSvgWidth: number
  alt2BubbleTextA: string
  alt2BubbleTextB: string
  alt2BubbleTextOffset: [number, number]
  alt2BubbleFontSize: number
  // Naruto run settings
  narutoSettings: NarutoRunSettings
  // Antenna animation settings
  antennaSettings: AntennaSettings
  // Click box settings
  clickBoxSettings: {
    x: number
    y: number
    z: number
    width: number
    height: number
    outline?: boolean
  }
  // Tail removed for now – will be replaced by external SVG
  bubbleExitOnHide?: boolean
  // Section blends
  wavesMix?: number
  servicesMix?: number
}

function FloatingRobot({ targetYRef, yawRef, pitchRef, rollRef, scaleRef, yBaseRef, bobAmpRef, bobFreqRef, aboutMix, showBubble, bubblePosition, bubbleSvgWidth, bubbleText, bubbleTextOffset, bubbleFontSize, altBubblePosition, altBubbleSvgWidth, altBubbleText, altBubbleText2, altBubbleTextOffset, altBubbleFontSize, alt2BubblePosition, alt2BubbleSvgWidth, alt2BubbleTextA, alt2BubbleTextB, alt2BubbleTextOffset, alt2BubbleFontSize, narutoSettings, antennaSettings, clickBoxSettings, wavesMix = 0, servicesMix = 0 }: FloatingProps) {
  // Store the model half-width (world units at scale 1) so we can compensate centering for scale changes
  const centreLocalRef = useRef<THREE.Vector3 | null>(null)
  const assetUrl = useMemo(() => new URL('./aja1.glb', import.meta.url).href, [])
  const gltf = useGLTF(assetUrl)
  const { gl, scene: threeScene, camera } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  // 0 = default bubble (uses bubbleText prop)
  // 1 = second bubble ("Hi I'm bobbl3")
  // 2 = third bubble (custom message)
  const [bubbleIndex, setBubbleIndex] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(0)

  // const familyOf = (idx: number) => (idx <= 2 ? 'primary' : idx <= 4 ? 'alt' : 'alt2')

  // Ensure each bubble appears once per cycle before repeating to avoid quick duplicates
  const allIndices = [0, 1, 2, 3, 4, 5, 6] as const
  const remainingIndicesRef = useRef<number[]>([...allIndices])

  // Track previous index and show state to speed up exits when switching within the same bubble family
  const prevIndexRef = useRef(bubbleIndex)
  const prevShowRef = useRef(showBubble)
  const getFamily = (idx: number) => (idx <= 2 ? 'primary' : idx <= 4 ? 'alt' : 'alt2') as 'primary' | 'alt' | 'alt2'
  const prevFamilyRef = useRef(getFamily(bubbleIndex))

  // Store current clock time for arm animation
  const clockTimeRef = useRef(0)

  const cycleBubble = () => {
    // Trigger arm animation on click - this interrupts any ongoing animations
    const currentTime = clockTimeRef.current
    // Safety check: ensure we have a valid time before starting animation
    if (currentTime > 0 && !isNaN(currentTime)) {
      armAnimationTime.current = currentTime
      isArmAnimating.current = true
    } else {
      return
    }
    
    // Stop Naruto run animations when clicking
    isNarutoRunning.current = false
    isReturningToIdle.current = false
    
    
    
    setBubbleIndex(curr => {
      // Ensure bag has items
      if (remainingIndicesRef.current.length === 0) {
        remainingIndicesRef.current = [...allIndices]
      }

      // Remove the current index from bag (if present) so it cannot be chosen next
      remainingIndicesRef.current = remainingIndicesRef.current.filter(i => i !== curr)

      // If bag is now empty (only current index was left) reset to full list without curr
      if (remainingIndicesRef.current.length === 0) {
        remainingIndicesRef.current = allIndices.filter(i => i !== curr)
      }

      const pool = remainingIndicesRef.current
      const randIdx = Math.floor(Math.random() * pool.length)
      const next = pool[randIdx] as 0 | 1 | 2 | 3 | 4 | 5 | 6
      // Remove chosen from remaining list
      remainingIndicesRef.current = remainingIndicesRef.current.filter(i => i !== next)
      return next
    })
  }

  // No scroll listener needed – ScrollRobot controls showBubble; when showBubble is false nothing renders.

  // Head tracking refs
  const headRef = useRef<THREE.Object3D | null>(null)
  const baseHeadRot = useRef({ x: 0, y: 0, z: 0 })
  const pointer = useRef({ nx: 0, ny: 0 })
  // Minimal gyro state: target nx from gamma (left/right); smoothed in frame loop
  const gyroHasEventRef = useRef(false)
  const gyroTargetNxRef = useRef(0)
  const gyroBaselineRef = useRef<number | null>(null)
  const gyroBaselinePitchRef = useRef<number | null>(null)
  const gyroTargetNyRef = useRef(0)

  // Arm animation refs
  const leftArmRef = useRef<THREE.Object3D | null>(null)
  const rightArmRef = useRef<THREE.Object3D | null>(null)
  const leftArmBaseRot = useRef({ x: 0, y: 0, z: 0 })
  const rightArmBaseRot = useRef({ x: 0, y: 0, z: 0 })
  const armAnimationTime = useRef(0)
  const isArmAnimating = useRef(false)
  const armAnimationDuration = 0.30 // 450ms - faster gentle flap

  // Antenna animation refs
  const leftAntennaRef = useRef<THREE.Object3D | null>(null)
  const rightAntennaRef = useRef<THREE.Object3D | null>(null)
  const leftAntennaBaseRot = useRef({ x: 0, y: 0, z: 0 })
  const rightAntennaBaseRot = useRef({ x: 0, y: 0, z: 0 })
  const isAntennaAnimating = useRef(false)
  const antennaAnimationStartTime = useRef(0)
  const antennaReturnToIdleStartTime = useRef(0)
  const isAntennaReturningToIdle = useRef(false)
  const antennaLastScrollStopTime = useRef(0)

  // Naruto run animation refs
  const isNarutoRunning = useRef(false)
  const lastScrollTime = useRef(0)
  const scrollVelocity = useRef(0)
  const lastYPosition = useRef(0)
  const narutoRunStartTime = useRef(0)
  const returnToIdleStartTime = useRef(0)
  const isReturningToIdle = useRef(false)
  const lastScrollStopTime = useRef(0)
  const wasHidden = useRef(false)

  // Production: remove dev centre guide setup

  useFrame((state, delta) => {
    const { clock } = state
    const t = clock.elapsedTime
    clockTimeRef.current = t // Store for arm animation timing
    const g = groupRef.current
    if (!g) return

    // Check for window visibility changes and reset animation state if needed
    const isHidden = document.hidden
    if (wasHidden.current && !isHidden) {
      // Just became visible - reset all animation states to prevent glitches
      isNarutoRunning.current = false
      isReturningToIdle.current = false
      isArmAnimating.current = false
      isAntennaAnimating.current = false
      isAntennaReturningToIdle.current = false
      
      // Reset ALL timing references to prevent race conditions
      scrollVelocity.current = 0
      lastScrollTime.current = t
      lastYPosition.current = targetYRef.current
      lastScrollStopTime.current = 0
      antennaLastScrollStopTime.current = 0
      
      // Reset arm animation timing to prevent glitches
      armAnimationTime.current = 0
      narutoRunStartTime.current = 0
      returnToIdleStartTime.current = 0
      
      // Reset antenna animation timing
      antennaAnimationStartTime.current = 0
      antennaReturnToIdleStartTime.current = 0
      
      // Reset arms to base position immediately
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = leftArmBaseRot.current.x
        leftArmRef.current.rotation.z = leftArmBaseRot.current.z
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = rightArmBaseRot.current.x
        rightArmRef.current.rotation.z = rightArmBaseRot.current.z
      }
      // Reset antennas to base position immediately
      const sameBone = leftAntennaRef.current === rightAntennaRef.current
      if (leftAntennaRef.current) {
        leftAntennaRef.current.rotation.x = leftAntennaBaseRot.current.x
        leftAntennaRef.current.rotation.y = leftAntennaBaseRot.current.y
        leftAntennaRef.current.rotation.z = leftAntennaBaseRot.current.z
      }
      if (rightAntennaRef.current && !sameBone) {
        // Only reset right antenna if it's a different bone
        rightAntennaRef.current.rotation.x = rightAntennaBaseRot.current.x
        rightAntennaRef.current.rotation.y = rightAntennaBaseRot.current.y
        rightAntennaRef.current.rotation.z = rightAntennaBaseRot.current.z
      }
      // Force a small fake movement to kick velocity detection immediately
      lastYPosition.current -= 0.0001
    }
    wasHidden.current = isHidden

    // Warn if delta is unexpectedly large ( > 0.2s )
    const deltaFrame = delta
    // Production: omit large-delta logging

    // Track scroll velocity for Naruto run animation
    const currentY = targetYRef.current
    const currentTime = t
    const timeDelta = deltaFrame
    
    if (timeDelta > 0) {
      const yDelta = Math.abs(currentY - lastYPosition.current)
      // Use per-frame delta to avoid long idle periods affecting velocity after tab switch
      scrollVelocity.current = yDelta / Math.max(timeDelta, 1e-4)
      lastYPosition.current = currentY
      lastScrollTime.current = currentTime
      
      // Detect if we should start Naruto running (velocity threshold) - only if enabled
      const shouldNarutoRun = narutoSettings.enabled && scrollVelocity.current > narutoSettings.velocityThreshold
      
      if (narutoSettings.enabled && shouldNarutoRun && !isNarutoRunning.current && !isReturningToIdle.current) {
        // Start Naruto run only if not in click animation
        if (!isArmAnimating.current) {
          isNarutoRunning.current = true
          narutoRunStartTime.current = t
        }
      } else if (!shouldNarutoRun && isNarutoRunning.current && !isReturningToIdle.current) {
        // Mark when scrolling stopped
        lastScrollStopTime.current = t
        isNarutoRunning.current = false
      }
      
      // Check if we should start returning to idle (with delay)
      if (narutoSettings.enabled && !shouldNarutoRun && !isNarutoRunning.current && !isReturningToIdle.current && 
          lastScrollStopTime.current > 0 && (t - lastScrollStopTime.current) >= narutoSettings.idleDelay) {
        isReturningToIdle.current = true
        returnToIdleStartTime.current = t
      }
      
      // If Naruto run is disabled, reset any ongoing arm animations
      if (!narutoSettings.enabled && (isNarutoRunning.current || isReturningToIdle.current)) {
        isNarutoRunning.current = false
        isReturningToIdle.current = false
      }

      // Antenna animation detection (separate threshold and logic) - only if enabled
      const shouldAntennaAnimate = antennaSettings.enabled && scrollVelocity.current > antennaSettings.velocityThreshold
      
      if (antennaSettings.enabled && shouldAntennaAnimate && !isAntennaAnimating.current && !isAntennaReturningToIdle.current) {
        isAntennaAnimating.current = true
        antennaAnimationStartTime.current = t
      } else if (!shouldAntennaAnimate && isAntennaAnimating.current && !isAntennaReturningToIdle.current) {
        // Mark when scrolling stopped for antennas
        antennaLastScrollStopTime.current = t
        isAntennaAnimating.current = false
      }
      
      // Check if we should start returning antennas to idle (with delay)
      if (antennaSettings.enabled && !shouldAntennaAnimate && !isAntennaAnimating.current && !isAntennaReturningToIdle.current && 
          antennaLastScrollStopTime.current > 0 && (t - antennaLastScrollStopTime.current) >= antennaSettings.idleDelay) {
        isAntennaReturningToIdle.current = true
        antennaReturnToIdleStartTime.current = t
      }
      
      // If antenna animation is disabled, reset any ongoing antenna animations
      if (!antennaSettings.enabled && (isAntennaAnimating.current || isAntennaReturningToIdle.current)) {
        isAntennaAnimating.current = false
        isAntennaReturningToIdle.current = false
      }
    }

    const baseAmp = typeof bobAmpRef.current === 'number' ? bobAmpRef.current : 0.06
    const freq = typeof bobFreqRef.current === 'number' ? bobFreqRef.current : 1.15
    // Reduce idle bobbing amplitude significantly in About (and during approach/exit)
    const effectiveMix = THREE.MathUtils.clamp(aboutMix ?? 0, 0, 1)
    const reduction = 0.7
    let amp = baseAmp * (1 - reduction * THREE.MathUtils.clamp(effectiveMix, 0, 1))
    // Keep a visible idle bob in Services
    if ((servicesMix ?? 0) > 0.2) {
      const floor = 0.03
      amp = Math.max(amp, floor)
    }
    const bob = Math.sin(t * freq) * amp
    // Section-specific responsive adjustments (About only), blended here for simplicity
    const vw = typeof window !== 'undefined' ? getStageSize().width : 1920
    const vh2 = typeof window !== 'undefined' ? window.innerHeight : 700
    const band = getBreakpointBand(vw)
    // Blend About-specific responsiveness during approach/exit using aboutMix (0..1)
    // Use exclusive tall height values for 1410px+ screens
    const aboutValues = getAboutRobotValues(vw, vh2)
    const aboutScaleBlend = 1 + (aboutValues.scale - 1) * THREE.MathUtils.clamp(aboutMix, 0, 1)
    const aboutY = aboutValues.yOffset * THREE.MathUtils.clamp(aboutMix, 0, 1)
    // Waves
    const wavesScaleTarget = WAVES_ROBOT_RESPONSIVE.scale[band]
    const wavesYTarget = WAVES_ROBOT_RESPONSIVE.yOffset[band]
    const wavesScaleBlend = 1 + (wavesScaleTarget - 1) * THREE.MathUtils.clamp(wavesMix, 0, 1)
    const wavesY = wavesYTarget * THREE.MathUtils.clamp(wavesMix, 0, 1)
    // Services
    const servicesScaleTarget = SERVICES_ROBOT_RESPONSIVE.scale[band]
    const servicesYTarget = SERVICES_ROBOT_RESPONSIVE.yOffset[band]
    const servicesScaleBlend = 1 + (servicesScaleTarget - 1) * THREE.MathUtils.clamp(servicesMix, 0, 1)
    // Apply height-responsive multiplier to fix viewport height drift in Services
    const vh = typeof window !== 'undefined' ? window.innerHeight : 700
    const servicesHeightMultiplier = getServicesHeightYMultiplier(vh)
    const servicesY = servicesYTarget * servicesHeightMultiplier * THREE.MathUtils.clamp(servicesMix, 0, 1)

    // --- World-space correction to steer robot toward screen-space X target (center + section xOffsets) ---
    {
      const ndcY = 0
      const camPos = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld)
      const dirRight = new THREE.Vector3(1, ndcY, 0.5).unproject(camera).sub(camPos).normalize()
      const tRight = Math.abs(dirRight.z) > 1e-6 ? (-camPos.z) / dirRight.z : 0
      const metresPerFrac = dirRight.x * tRight // 0.5→1.0 span (half screen) per 0.5 frac

      // Compute desired screen-space X target. On xxs/xs/sx, force exact center (no lateral influence).
      const clampFrac = (v: number) => THREE.MathUtils.clamp(v, -0.45, 0.45)
      const isSmallWidth = band === 'xxs' || band === 'xs' || band === 'sx'
      let targetScreenFrac: number
      if (isSmallWidth) {
        targetScreenFrac = 0.5
      } else {
        const homeXFrac = clampFrac(ROBOT_RESPONSIVE.xOffset[band] ?? 0)
        // Use About xOffset with tall height exclusive override for 1410px+ screens
        const aboutXOffset = aboutValues.isTallHeightExclusive ? aboutValues.xOffset : getInterpolatedResponsiveValue(ABOUT_ROBOT_RESPONSIVE, vw, 'xOffset')
        const aboutXFrac = clampFrac(aboutXOffset) * THREE.MathUtils.clamp(aboutMix ?? 0, 0, 1)
        const wavesXFrac = clampFrac(WAVES_ROBOT_RESPONSIVE.xOffset[band] ?? 0) * THREE.MathUtils.clamp(wavesMix ?? 0, 0, 1)
        const servicesXFrac = clampFrac(SERVICES_ROBOT_RESPONSIVE.xOffset[band] ?? 0) * THREE.MathUtils.clamp(servicesMix ?? 0, 0, 1)
        // Final target fraction within the viewport (keep safely on-screen)
        targetScreenFrac = THREE.MathUtils.clamp(0.5 + homeXFrac + aboutXFrac + wavesXFrac + servicesXFrac, 0.1, 0.9)
      }
      const targetNdcX = targetScreenFrac * 2 - 1

      // Measure robot centre error vs target and correct smoothly
      if (centreLocalRef.current == null && gltf && gltf.scene) {
        const b = new THREE.Box3().setFromObject(gltf.scene)
        centreLocalRef.current = b.getCenter(new THREE.Vector3())
      }

      if (centreLocalRef.current) {
        const cWorld = centreLocalRef.current.clone()
        g.localToWorld(cWorld)
        const ndc = cWorld.clone().project(camera)
        const deltaFrac = ndc.x - targetNdcX
        const correctionWorld = -deltaFrac * metresPerFrac * 2
        const targetX = g.position.x + correctionWorld
        g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, 0.15)
      }
    }
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      targetYRef.current + yBaseRef.current + aboutY + wavesY + servicesY + bob,
      0.12
    )

    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pitchRef.current, 0.1)
    // Apply yaw with guard: on xxs/xs/sx and height >= 1220, disable yaw updates entirely
    const blockYawForTallSmall = (band === 'xxs' || band === 'xs' || band === 'sx') && (vh2 >= 1220)
    if (!blockYawForTallSmall) {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, yawRef.current, 0.1)
    }
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, rollRef.current, 0.1)

    const sca = THREE.MathUtils.lerp(
      g.scale.x,
      scaleRef.current * aboutScaleBlend * wavesScaleBlend * servicesScaleBlend,
      0.12
    )
    g.scale.setScalar(sca)

    // Head tracking (snappier smoothing) + smooth gyro blend (left/right only)
    if (headRef.current) {
      // Smoothly blend pointer.nx/ny toward gyro targets when gyro active; else keep pointer (mouse) only
      if (gyroHasEventRef.current) {
        const blend = 0.25 // faster step toward target per frame
        pointer.current.nx = THREE.MathUtils.lerp(pointer.current.nx, gyroTargetNxRef.current, blend)
        pointer.current.ny = THREE.MathUtils.lerp(pointer.current.ny, gyroTargetNyRef.current, blend)
      }
      const maxYaw = 0.35
      const maxPitch = 0.25
      const ty = baseHeadRot.current.y + THREE.MathUtils.clamp(pointer.current.nx, -1, 1) * maxYaw
      const tx = baseHeadRot.current.x + THREE.MathUtils.clamp(pointer.current.ny, -1, 1) * maxPitch
      const smoothing = 0.35 // faster head tracking
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, ty, smoothing)
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, tx, smoothing)
    }

    // Naruto run and arm animations (priority: click animation > naruto run > idle)
    if (isArmAnimating.current) {
      // PRIORITY 1: Click animation (highest priority) - same as before
      const elapsed = t - armAnimationTime.current
      
      // Safety check: if elapsed time is negative or too large, reset animation
      if (elapsed < 0 || elapsed > 5.0) {
        isArmAnimating.current = false
        if (leftArmRef.current) {
          leftArmRef.current.rotation.z = leftArmBaseRot.current.z
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.z = rightArmBaseRot.current.z
        }
      } else if (elapsed >= armAnimationDuration) {
        // Animation done - snap back to base instantly
        isArmAnimating.current = false
        if (leftArmRef.current) {
          leftArmRef.current.rotation.z = leftArmBaseRot.current.z
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.z = rightArmBaseRot.current.z
        }
      } else {
        // Simple flap - up then down (faster)
        const progress = elapsed / armAnimationDuration // 0 to 1
        
        let flapAmount = 0
        if (progress < 0.5) {
          // First half: go up slowly
          flapAmount = (progress / 0.5) * 0.3 // Small movement up
        } else {
          // Second half: go down slowly
          flapAmount = (1 - (progress - 0.5) / 0.5) * 0.3 // Back to base
        }
        
        if (leftArmRef.current) {
          // Flip direction so left arm flaps outward/up (not inward)
          const newRotZ = leftArmBaseRot.current.z - flapAmount
          // Safety clamp: prevent extreme rotations
          leftArmRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
        }
        if (rightArmRef.current) {
          // Flip direction so right arm flaps outward/up
          const newRotZ = rightArmBaseRot.current.z + flapAmount
          // Safety clamp: prevent extreme rotations
          rightArmRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
        }
      }
    } else if (isNarutoRunning.current) {
      // Naruto run pose - arms back behind the body
      const elapsed = t - narutoRunStartTime.current
      
      // Safety check for Naruto run timing
      if (elapsed < 0 || elapsed > 10.0) {
        isNarutoRunning.current = false
        isReturningToIdle.current = false
      } else {
        const transitionProgress = Math.min(elapsed / narutoSettings.transitionDuration, 1)
      
      // Smooth easing function for natural movement
      const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
      const easedProgress = narutoSettings.useEasing ? 
        easeInOutCubic(Math.min(transitionProgress, 1)) * narutoSettings.easingStrength : 
        transitionProgress
      
      if (leftArmRef.current) {
        // Left arm goes back (positive X) and slightly inward (positive Z)
        const targetX = leftArmBaseRot.current.x + (narutoSettings.armAngleX * easedProgress)
        const targetZ = leftArmBaseRot.current.z + (narutoSettings.armAngleZ * easedProgress)
        
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          targetX,
          narutoSettings.lerpSpeed
        )
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.z,
          targetZ,
          narutoSettings.lerpSpeed
        )
      }
      if (rightArmRef.current) {
        // Right arm goes back (positive X) and slightly inward (negative Z)
        const targetX = rightArmBaseRot.current.x + (narutoSettings.armAngleX * easedProgress)
        const targetZ = rightArmBaseRot.current.z - (narutoSettings.armAngleZ * easedProgress)
        
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          targetX,
          narutoSettings.lerpSpeed
        )
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          targetZ,
          narutoSettings.lerpSpeed
        )
      }
      }
    } else if (isReturningToIdle.current) {
      // Smooth transition back to idle pose
      const elapsed = t - returnToIdleStartTime.current
      const transitionProgress = Math.min(elapsed / narutoSettings.transitionDuration, 1)
      
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          leftArmBaseRot.current.x,
          narutoSettings.returnLerpSpeed
        )
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.z,
          leftArmBaseRot.current.z,
          narutoSettings.returnLerpSpeed
        )
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          rightArmBaseRot.current.x,
          narutoSettings.returnLerpSpeed
        )
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          rightArmBaseRot.current.z,
          narutoSettings.returnLerpSpeed
        )
      }
      
      // Check if transition is complete (using a tolerance for smooth completion)
      const tolerance = 0.01
      const leftComplete = !leftArmRef.current || 
        (Math.abs(leftArmRef.current.rotation.x - leftArmBaseRot.current.x) < tolerance &&
         Math.abs(leftArmRef.current.rotation.z - leftArmBaseRot.current.z) < tolerance)
      const rightComplete = !rightArmRef.current || 
        (Math.abs(rightArmRef.current.rotation.x - rightArmBaseRot.current.x) < tolerance &&
         Math.abs(rightArmRef.current.rotation.z - rightArmBaseRot.current.z) < tolerance)
      
      if ((leftComplete && rightComplete) || transitionProgress >= 1) {
        isReturningToIdle.current = false
      }
    }

    // Antenna animations (independent of arm animations)
    if (isAntennaAnimating.current) {
      // Antenna scroll animation - rotate back when scrolling
      const elapsed = t - antennaAnimationStartTime.current
      
      // Safety check: if elapsed time is negative or too large, reset animation
      if (elapsed < 0 || elapsed > 10.0) {
        isAntennaAnimating.current = false
        isAntennaReturningToIdle.current = false
      } else {
        const transitionProgress = Math.min(elapsed / antennaSettings.transitionDuration, 1)
      
      // Smooth easing function for natural movement
      const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
      const easedProgress = antennaSettings.useEasing ? 
        easeInOutCubic(Math.min(transitionProgress, 1)) * antennaSettings.easingStrength : 
        transitionProgress
      
      // Check if both antenna refs point to the same bone (single bone controlling both)
      const sameBone = leftAntennaRef.current === rightAntennaRef.current
      
      if (leftAntennaRef.current) {
        // Antennas rotate BACKWARD (negative X) when scrolling - wind effect
        const targetX = leftAntennaBaseRot.current.x - (antennaSettings.antennaAngleX * easedProgress)
        const targetY = leftAntennaBaseRot.current.y + (antennaSettings.antennaAngleY * easedProgress)
        const targetZ = leftAntennaBaseRot.current.z + (antennaSettings.antennaAngleZ * easedProgress)
        
        const newRotX = THREE.MathUtils.lerp(
          leftAntennaRef.current.rotation.x,
          targetX,
          antennaSettings.lerpSpeed
        )
        const newRotY = THREE.MathUtils.lerp(
          leftAntennaRef.current.rotation.y,
          targetY,
          antennaSettings.lerpSpeed
        )
        const newRotZ = THREE.MathUtils.lerp(
          leftAntennaRef.current.rotation.z,
          targetZ,
          antennaSettings.lerpSpeed
        )
        
        // Safety clamp: prevent extreme antenna rotations
        leftAntennaRef.current.rotation.x = THREE.MathUtils.clamp(newRotX, -Math.PI, Math.PI)
        leftAntennaRef.current.rotation.y = THREE.MathUtils.clamp(newRotY, -Math.PI, Math.PI)
        leftAntennaRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
      }
      if (rightAntennaRef.current && !sameBone) {
        // Only apply to right antenna if it's a different bone
        // Right antenna rotates BACKWARD (negative X) and slightly outward (opposite Y)
        const targetX = rightAntennaBaseRot.current.x - (antennaSettings.antennaAngleX * easedProgress)
        const targetY = rightAntennaBaseRot.current.y - (antennaSettings.antennaAngleY * easedProgress)
        const targetZ = rightAntennaBaseRot.current.z - (antennaSettings.antennaAngleZ * easedProgress)
        
        const newRotX = THREE.MathUtils.lerp(
          rightAntennaRef.current.rotation.x,
          targetX,
          antennaSettings.lerpSpeed
        )
        const newRotY = THREE.MathUtils.lerp(
          rightAntennaRef.current.rotation.y,
          targetY,
          antennaSettings.lerpSpeed
        )
        const newRotZ = THREE.MathUtils.lerp(
          rightAntennaRef.current.rotation.z,
          targetZ,
          antennaSettings.lerpSpeed
        )
        
        // Safety clamp: prevent extreme antenna rotations
        rightAntennaRef.current.rotation.x = THREE.MathUtils.clamp(newRotX, -Math.PI, Math.PI)
        rightAntennaRef.current.rotation.y = THREE.MathUtils.clamp(newRotY, -Math.PI, Math.PI)
        rightAntennaRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
      }
      }
    } else if (isAntennaReturningToIdle.current) {
      // Smooth transition back to idle pose for antennas
      const elapsed = t - antennaReturnToIdleStartTime.current
      const transitionProgress = Math.min(elapsed / antennaSettings.transitionDuration, 1)
      
      // Check if both antenna refs point to the same bone (single bone controlling both)
      const sameBone = leftAntennaRef.current === rightAntennaRef.current
      
      if (leftAntennaRef.current) {
        const newRotX = THREE.MathUtils.lerp(
          leftAntennaRef.current.rotation.x,
          leftAntennaBaseRot.current.x,
          antennaSettings.returnLerpSpeed
        )
        const newRotY = THREE.MathUtils.lerp(
          leftAntennaRef.current.rotation.y,
          leftAntennaBaseRot.current.y,
          antennaSettings.returnLerpSpeed
        )
        const newRotZ = THREE.MathUtils.lerp(
          leftAntennaRef.current.rotation.z,
          leftAntennaBaseRot.current.z,
          antennaSettings.returnLerpSpeed
        )
        
        // Safety clamp: prevent extreme antenna rotations during return
        leftAntennaRef.current.rotation.x = THREE.MathUtils.clamp(newRotX, -Math.PI, Math.PI)
        leftAntennaRef.current.rotation.y = THREE.MathUtils.clamp(newRotY, -Math.PI, Math.PI)
        leftAntennaRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
      }
      if (rightAntennaRef.current && !sameBone) {
        // Only apply to right antenna if it's a different bone
        const newRotX = THREE.MathUtils.lerp(
          rightAntennaRef.current.rotation.x,
          rightAntennaBaseRot.current.x,
          antennaSettings.returnLerpSpeed
        )
        const newRotY = THREE.MathUtils.lerp(
          rightAntennaRef.current.rotation.y,
          rightAntennaBaseRot.current.y,
          antennaSettings.returnLerpSpeed
        )
        const newRotZ = THREE.MathUtils.lerp(
          rightAntennaRef.current.rotation.z,
          rightAntennaBaseRot.current.z,
          antennaSettings.returnLerpSpeed
        )
        
        // Safety clamp: prevent extreme antenna rotations during return
        rightAntennaRef.current.rotation.x = THREE.MathUtils.clamp(newRotX, -Math.PI, Math.PI)
        rightAntennaRef.current.rotation.y = THREE.MathUtils.clamp(newRotY, -Math.PI, Math.PI)
        rightAntennaRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
      }
      
      // Check if transition is complete (using a tolerance for smooth completion)
      const tolerance = 0.01
      const leftComplete = !leftAntennaRef.current || 
        (Math.abs(leftAntennaRef.current.rotation.x - leftAntennaBaseRot.current.x) < tolerance &&
         Math.abs(leftAntennaRef.current.rotation.y - leftAntennaBaseRot.current.y) < tolerance &&
         Math.abs(leftAntennaRef.current.rotation.z - leftAntennaBaseRot.current.z) < tolerance)
      
      // If same bone, only check left completion; otherwise check both
      const rightComplete = !rightAntennaRef.current || sameBone || 
        (Math.abs(rightAntennaRef.current.rotation.x - rightAntennaBaseRot.current.x) < tolerance &&
         Math.abs(rightAntennaRef.current.rotation.y - rightAntennaBaseRot.current.y) < tolerance &&
         Math.abs(rightAntennaRef.current.rotation.z - rightAntennaBaseRot.current.z) < tolerance)
      
      if ((leftComplete && rightComplete) || transitionProgress >= 1) {
        isAntennaReturningToIdle.current = false
      }
    }

    // Production: remove dev guide overlay update
  })

  // Find head and arms once
  useEffect(() => {
    // Find head
    gltf.scene.traverse(o => {
      const names = ['Head_2', 'Head', 'head', 'Helmet', 'helmet']
      if (names.includes(o.name)) headRef.current = o
    })
    if (!headRef.current) {
      // fallback highest mesh by Y
      let bestY = -Infinity
      gltf.scene.traverse(o => {
        // @ts-expect-error isMesh
        if (o.isMesh) {
          if (o.position.y > bestY) { bestY = o.position.y; headRef.current = o }
        }
      })
    }
    if (headRef.current) {
      baseHeadRot.current = { x: headRef.current.rotation.x, y: headRef.current.rotation.y, z: headRef.current.rotation.z }
    }

    // Find arm bones
    gltf.scene.traverse((obj: THREE.Object3D) => {
      // Try common arm bone names
      const leftArmNames = ['L_arm', 'LeftArm', 'Left_Arm', 'Arm_L', 'arm_l', 'L.arm', 'Armature.001', 'L_upperarm', 'LeftUpperArm']
      const rightArmNames = ['R_arm', 'RightArm', 'Right_Arm', 'Arm_R', 'arm_r', 'R.arm', 'Armature.002', 'R_upperarm', 'RightUpperArm']
      
      if (leftArmNames.includes(obj.name)) {
        leftArmRef.current = obj
        leftArmBaseRot.current = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z }
      }
      if (rightArmNames.includes(obj.name)) {
        rightArmRef.current = obj
        rightArmBaseRot.current = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z }
      }
    })

    // If not found by name, search in skeleton bones
    if (!leftArmRef.current || !rightArmRef.current) {
      gltf.scene.traverse((obj: THREE.Object3D) => {
        const skinned = obj as unknown as { isSkinnedMesh?: boolean; skeleton?: { bones: THREE.Bone[] } }
        if (skinned.isSkinnedMesh && skinned.skeleton && Array.isArray(skinned.skeleton.bones)) {
          const bones: THREE.Bone[] = skinned.skeleton.bones
          for (const bone of bones) {
            if (!leftArmRef.current && bone.name.toLowerCase().includes('arm') && (bone.name.toLowerCase().includes('l') || bone.name.toLowerCase().includes('left'))) {
              leftArmRef.current = bone
              leftArmBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
            }
            if (!rightArmRef.current && bone.name.toLowerCase().includes('arm') && (bone.name.toLowerCase().includes('r') || bone.name.toLowerCase().includes('right'))) {
              rightArmRef.current = bone
              rightArmBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
            }
          }
        }
      })
    }

    // Debug: Log all bone names to help identify arm bones
    const allBones: string[] = []
    gltf.scene.traverse((obj: THREE.Object3D) => {
      const skinned = obj as unknown as { isSkinnedMesh?: boolean; skeleton?: { bones: THREE.Bone[] } }
      if (skinned.isSkinnedMesh && skinned.skeleton && Array.isArray(skinned.skeleton.bones)) {
        const bones: THREE.Bone[] = skinned.skeleton.bones
        bones.forEach(bone => {
          if (!allBones.includes(bone.name)) {
            allBones.push(bone.name)
          }
        })
      }
    })
    
    // Find antenna bones
    gltf.scene.traverse((obj: THREE.Object3D) => {
      // Try common antenna/ear bone names including case variations
      const leftAntennaNames = ['L_antenna', 'LeftAntenna', 'Left_Antenna', 'Antenna_L', 'antenna_l', 'L.antenna', 'L_ear', 'LeftEar', 'Left_Ear', 'Ear_L', 'ear_l', 'L.ear', 'L_lantena', 'Lantena_L', 'lantena_l', 'L.lantena', 'l_ear']
      const rightAntennaNames = ['R_antenna', 'RightAntenna', 'Right_Antenna', 'Antenna_R', 'antenna_r', 'R.antenna', 'R_ear', 'RightEar', 'Right_Ear', 'Ear_R', 'ear_r', 'R.ear', 'R_lantena', 'Lantena_R', 'lantena_r', 'R.lantena', 'r_ear']
      // Single antenna bone that controls both (common in robot models)
      const singleAntennaNames = ['Antenna', 'antenna', 'Lantena', 'lantena', 'Lantena.001', 'Antenna.001', 'Ears', 'ears']
      
      if (leftAntennaNames.includes(obj.name)) {
        leftAntennaRef.current = obj
        leftAntennaBaseRot.current = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z }
      }
      if (rightAntennaNames.includes(obj.name)) {
        rightAntennaRef.current = obj
        rightAntennaBaseRot.current = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z }
      }
      // If it's a single bone controlling both antennas, use it for both refs
      if (singleAntennaNames.includes(obj.name)) {
        leftAntennaRef.current = obj
        rightAntennaRef.current = obj // Same bone for both
        leftAntennaBaseRot.current = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z }
        rightAntennaBaseRot.current = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z }
      }
    })

    // If not found by name, search in skeleton bones for antenna/ear/lantena
    if (!leftAntennaRef.current || !rightAntennaRef.current) {
      gltf.scene.traverse((obj: THREE.Object3D) => {
        const skinned = obj as unknown as { isSkinnedMesh?: boolean; skeleton?: { bones: THREE.Bone[] } }
        if (skinned.isSkinnedMesh && skinned.skeleton && Array.isArray(skinned.skeleton.bones)) {
          const bones: THREE.Bone[] = skinned.skeleton.bones
          for (const bone of bones) {
            // Look for antenna or ear bones including lantena
            const boneLower = bone.name.toLowerCase()
            
            // Check for single antenna bone first
            if ((boneLower.includes('antenna') || boneLower.includes('ear') || boneLower.includes('lantena')) && 
                !boneLower.includes('l') && !boneLower.includes('r') && !boneLower.includes('left') && !boneLower.includes('right')) {
              // Single bone controlling both antennas
              leftAntennaRef.current = bone
              rightAntennaRef.current = bone
              leftAntennaBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
              rightAntennaBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
              break
            }
            
            // Otherwise look for separate left/right bones - be more specific about left vs right
            if (!leftAntennaRef.current && (boneLower.includes('antenna') || boneLower.includes('ear') || boneLower.includes('lantena'))) {
              // Check for left indicators (L, left) but NOT right indicators (R, right)
              const hasLeft = boneLower.includes('l_') || boneLower.includes('_l') || boneLower.includes('left')
              const hasRight = boneLower.includes('r_') || boneLower.includes('_r') || boneLower.includes('right')
              if (hasLeft && !hasRight) {
                leftAntennaRef.current = bone
                leftAntennaBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
              }
            }
            if (!rightAntennaRef.current && (boneLower.includes('antenna') || boneLower.includes('ear') || boneLower.includes('lantena'))) {
              // Check for right indicators (R, right) but NOT left indicators (L, left)
              const hasLeft = boneLower.includes('l_') || boneLower.includes('_l') || boneLower.includes('left')
              const hasRight = boneLower.includes('r_') || boneLower.includes('_r') || boneLower.includes('right')
              if (hasRight && !hasLeft) {
                rightAntennaRef.current = bone
                rightAntennaBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
              }
            }
          }
        }
      })
    }

    // Production: remove verbose console diagnostics

    // After GLB mounts, compile shaders/programs with the loaded meshes to avoid first-frame hitch
    try {
      const compileMethod = (gl as unknown as { compile?: (s: THREE.Scene, c: THREE.Camera) => void }).compile
      if (compileMethod && threeScene && camera) {
        // Slight defer to ensure materials are fully attached
        setTimeout(() => compileMethod(threeScene, camera as unknown as THREE.Camera), 0)
      }
    } catch {
      // Swallow safely in production
    }
  }, [gltf.scene, camera, gl, threeScene])

  // Pointer move listener
  useEffect(() => {
    // Disable hover tracking on touch/coarse pointers (mobile)
    if (typeof window !== 'undefined') {
      const navWithTouch = navigator as Navigator & { maxTouchPoints?: number }
      const isCoarse = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) || ((navWithTouch.maxTouchPoints ?? 0) > 0)
      if (isCoarse) return
    }
    let raf = 0
    const onMove = (e: MouseEvent) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        const stage = document.getElementById('robot-stage') as HTMLElement | null
        const w = stage?.clientWidth || window.innerWidth
        const h = stage?.clientHeight || window.innerHeight
        const rect = stage?.getBoundingClientRect()
        const xRel = rect ? e.clientX - rect.left : e.clientX
        const yRel = rect ? e.clientY - rect.top : e.clientY
        const nx = (xRel / Math.max(1, w)) * 2 - 1
        const ny = (yRel / Math.max(1, h)) * 2 - 1
        pointer.current = { nx, ny }
        raf = 0
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // Minimal, smooth gyro control using constants from GYRO_DEFAULTS
  useEffect(() => {
    if (typeof window === 'undefined') return
    // Only enable gyro on touch/coarse-pointer devices to avoid interfering with mouse on desktop
    const navWithTouch = navigator as Navigator & { maxTouchPoints?: number }
    const isCoarse = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) || ((navWithTouch.maxTouchPoints ?? 0) > 0)
    if (!isCoarse) {
      gyroHasEventRef.current = false
      return
    }
    if (!('DeviceOrientationEvent' in window)) return
    const deadzone = GYRO_DEFAULTS.deadzone
    const sensitivity = GYRO_DEFAULTS.sensitivity
    const max = GYRO_DEFAULTS.maxRight
    const leftMax = GYRO_DEFAULTS.maxLeft
    const direction = GYRO_DEFAULTS.direction
    const leftBoost = GYRO_DEFAULTS.leftBoost
    // Pitch (up/down) settings
    const pitchDeadzone = GYRO_DEFAULTS.pitchDeadzone
    const pitchUpGain = GYRO_DEFAULTS.pitchUpGain
    const pitchDownGain = GYRO_DEFAULTS.pitchDownGain
    const pitchClamp = GYRO_DEFAULTS.pitchClamp
    const onOrientation = (e: DeviceOrientationEvent) => {
      const gamma = typeof e.gamma === 'number' ? e.gamma : 0
      if (gyroBaselineRef.current == null) gyroBaselineRef.current = gamma
      const delta = gamma - gyroBaselineRef.current
      let nx = THREE.MathUtils.clamp(delta / GYRO_DEFAULTS.yawDivisor, -1, 1)
      nx *= direction
      if (Math.abs(nx) < deadzone) nx = 0
      nx = nx * sensitivity
      if (nx < 0) nx = nx * leftBoost
      nx = THREE.MathUtils.clamp(nx, -leftMax, max)
      gyroTargetNxRef.current = nx
      // Pitch (beta) -> tiny up, bigger down
      const beta = typeof e.beta === 'number' ? e.beta : 0
      if (gyroBaselinePitchRef.current == null) gyroBaselinePitchRef.current = beta
      const pDelta = beta - gyroBaselinePitchRef.current
      let ny = THREE.MathUtils.clamp(pDelta / GYRO_DEFAULTS.pitchDivisor, -1, 1)
      if (Math.abs(ny) < pitchDeadzone) ny = 0
      ny = ny * (ny < 0 ? pitchUpGain : pitchDownGain) // up (negative) tiny, down (positive) bigger
      ny = THREE.MathUtils.clamp(ny, -pitchClamp, pitchClamp)
      gyroTargetNyRef.current = ny
      gyroHasEventRef.current = true
    }
    window.addEventListener('deviceorientation', onOrientation as EventListener, { passive: true })
    return () => {
      window.removeEventListener('deviceorientation', onOrientation as EventListener)
    }
  }, [])

  // Apply responsive bubble settings unless Leva overrides are in effect upstream
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1920
  const vh = typeof window !== 'undefined' ? window.innerHeight : 700
  const band = getBreakpointBand(vw)
  // Small bubble mode: for smaller screens OR tall screens (1410px+), use single top bubble that cycles all states
  const isSmallBubbleMode = ['xxs', 'xs', 'sx', 'sm'].includes(band) || isMobileLikeScreen(vw, vh)
  // Keep band-specific responsive positions/sizing even in small mode
  const resp = BUBBLES_RESPONSIVE[band]
  // For small mode, force a single primary bubble and place it above character
  const bubblePosFinal = bubblePosition ?? (resp.primary.position as [number, number, number])
  const bubbleWidthFinal = bubbleSvgWidth ?? resp.primary.width
  const bubbleTextOffsetFinal = bubbleTextOffset ?? (resp.primary.textOffset as [number, number])
  const bubbleFontSizeFinal = bubbleFontSize ?? resp.primary.fontSize

  const altBubblePosFinal = altBubblePosition ?? (resp.alt.position as [number, number, number])
  const altBubbleWidthFinal = altBubbleSvgWidth ?? resp.alt.width
  const altBubbleTextOffsetFinal = altBubbleTextOffset ?? (resp.alt.textOffset as [number, number])
  const altBubbleFontSizeFinal = altBubbleFontSize ?? resp.alt.fontSize

  const alt2BubblePosFinal = alt2BubblePosition ?? (resp.alt2.position as [number, number, number])
  const alt2BubbleWidthFinal = alt2BubbleSvgWidth ?? resp.alt2.width
  const alt2BubbleTextOffsetFinal = alt2BubbleTextOffset ?? (resp.alt2.textOffset as [number, number])
  const alt2BubbleFontSizeFinal = alt2BubbleFontSize ?? resp.alt2.fontSize

  // Apply height-responsive bubble adjustments to maintain proportions
  const heightMultipliers = getHeightBubbleMultipliers(vh)
  
  // Apply height multipliers to bubble dimensions and positions
  // Primary bubble: X decreases as height increases (moves left), Y adjustable
  const bubblePosFinalAdjusted: [number, number, number] = [
    (bubblePosFinal[0] + heightMultipliers.primaryXOffset) * heightMultipliers.position,
    (bubblePosFinal[1] + heightMultipliers.primaryYOffset) * heightMultipliers.position, 
    bubblePosFinal[2] * heightMultipliers.position
  ]
  const bubbleWidthFinalAdjusted = bubbleWidthFinal * heightMultipliers.size
  const bubbleFontSizeFinalAdjusted = bubbleFontSizeFinal * heightMultipliers.size
  
  // Alt1 bubble: X decreases as height increases (moves left), Y adjustable
  const altBubblePosFinalAdjusted: [number, number, number] = [
    (altBubblePosFinal[0] + heightMultipliers.alt1XOffset) * heightMultipliers.position,
    (altBubblePosFinal[1] + heightMultipliers.alt1YOffset) * heightMultipliers.position,
    altBubblePosFinal[2] * heightMultipliers.position
  ]
  const altBubbleWidthFinalAdjusted = altBubbleWidthFinal * heightMultipliers.size
  const altBubbleFontSizeFinalAdjusted = altBubbleFontSizeFinal * heightMultipliers.size
  
  // Alt2 bubble: X increases as height increases (moves right), Y adjustable
  const alt2BubblePosFinalAdjusted: [number, number, number] = [
    (alt2BubblePosFinal[0] + heightMultipliers.alt2XOffset) * heightMultipliers.position,
    (alt2BubblePosFinal[1] + heightMultipliers.alt2YOffset) * heightMultipliers.position,
    alt2BubblePosFinal[2] * heightMultipliers.position
  ]
  const alt2BubbleWidthFinalAdjusted = alt2BubbleWidthFinal * heightMultipliers.size
  const alt2BubbleFontSizeFinalAdjusted = alt2BubbleFontSizeFinal * heightMultipliers.size

  const sxBubbleUrl = useMemo(() => new URL('../../assets/sx-bubble.svg', import.meta.url).href, [])
  const bubbleSvgHeight = useMemo(() => {
    const defaultRatio = 161.5 / 307.1
    const sxRatio = 178.7 / 255.8
    return bubbleWidthFinalAdjusted * (isSmallBubbleMode ? sxRatio : defaultRatio)
  }, [bubbleWidthFinalAdjusted, isSmallBubbleMode])
  const altBubbleSvgHeight = useMemo(() => (altBubbleWidthFinalAdjusted * 162) / 287.5, [altBubbleWidthFinalAdjusted])
  const alt2BubbleSvgHeight = useMemo(() => (alt2BubbleWidthFinalAdjusted * 156.6) / 278.3, [alt2BubbleWidthFinalAdjusted])

  // Unified pop animation settings
  const POP_EASE = [0.22, 1, 0.36, 1] as [number, number, number, number]
  const POP_IN = { duration: 0.35, ease: POP_EASE }
  // Faster universal exit (no upward shift)
  const POP_OUT = { scale: 0.85, opacity: 0, y: 0, transition: { duration: 0.08, ease: POP_EASE } }
  const FAST_OUT = { scale: 0.85, opacity: 0, y: 0, transition: { duration: 0.08, ease: POP_EASE } }



  // Determine text content for the primary bubble on xxs by combining all states
  const primaryTextContent = isSmallBubbleMode
    ? (bubbleIndex === 0 ? bubbleText
      : bubbleIndex === 1 ? bubbleText
      : bubbleIndex === 2 ? BUBBLE_DEFAULTS.text2
      : bubbleIndex === 3 ? altBubbleText
      : bubbleIndex === 4 ? altBubbleText2
      : bubbleIndex === 5 ? alt2BubbleTextA
      : alt2BubbleTextB)
    : bubbleText

  // Production: remove bubble swap debug

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0]}
      scale={[1, 1, 1]}
      onClick={e => {
        e.stopPropagation()
        cycleBubble()
      }}
    >
      {/* Give the whole robot a click target without stealing page clicks: pointer events are disabled on Canvas wrapper.
          We keep group onClick for accessibility when Canvas is enabled in the future. */}
      <primitive object={gltf.scene as unknown as THREE.Object3D} onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); cycleBubble() }} />

      {/* Invisible/outlined DOM hit area near the robot to allow clicking the GLB even when Canvas is click-through */}
      <Html position={[clickBoxSettings.x ?? CLICK_BOX_DEFAULTS.x, clickBoxSettings.y ?? CLICK_BOX_DEFAULTS.y, clickBoxSettings.z ?? CLICK_BOX_DEFAULTS.z]} center sprite zIndexRange={[60, 100]}>
        <div
          onClick={(e) => { e.stopPropagation(); cycleBubble() }}
          style={{
            width: `${(clickBoxSettings.width ?? CLICK_BOX_DEFAULTS.width)}px`,
            height: `${(clickBoxSettings.height ?? CLICK_BOX_DEFAULTS.height)}px`,
            pointerEvents: 'auto',
            background: 'transparent',
            border: (clickBoxSettings.outline ?? CLICK_BOX_DEFAULTS.outline) ? '1px dashed rgba(255,0,0,0.7)' : 'none',
            outline: 'none'
          }}
          aria-label="Robot click area"
        />
      </Html>
      {/* Primary bubble wrapper – small mode shows only primary bubble (single state) */}
      {/* Hide ALL bubbles for tall screens (1410px+) */}
      {vh < 1410 && (isSmallBubbleMode ? true : bubbleIndex <= 2) && (
      <Html position={bubblePosFinalAdjusted} center sprite zIndexRange={[60, 100]}>
        <AnimatePresence mode="wait" initial>
          {showBubble && (
            <motion.div
              key="bubbleWrapperMain"
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ scale: 0, opacity: 0, y: 12, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
              
              style={{ position: 'relative' }}
            >
              <AnimatePresence mode="wait" initial>
              {(isSmallBubbleMode || bubbleIndex === 0) && (
                <motion.div
                  key={isSmallBubbleMode ? `bubble-small-${bubbleIndex}` : 'bubble-0'}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={(prevFamilyRef.current === 'primary' && prevShowRef.current && showBubble && prevIndexRef.current !== bubbleIndex) ? FAST_OUT : POP_OUT}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ position: 'relative', width: `${bubbleWidthFinalAdjusted}px`, height: `${bubbleSvgHeight}px`, transform: ' translateZ(0)', pointerEvents: 'auto' }}
                  onClick={(e) => { e.stopPropagation(); cycleBubble() }}
                >
                  {isSmallBubbleMode ? (
                    <img src={sxBubbleUrl} alt="bubble" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
                  ) : (
                    <svg viewBox="0 0 307.1 161.5" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
                      <defs>
                        <style>
                          {`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}
                        </style>
                      </defs>
                      <path className="cls-1" d="M27.5,53.6c.7,0,1.3-.4,1.7-.9.4-.6.4-1.3,0-2-.1-.3-12.2-23.6-21.2-40.7,18.6,15.4,37.4,30.5,54.9,43.9.4.3.9.5,1.4.4,4.5-.4,121.1.3,228.7,1.1,6.3,0,11.5,5.2,11.5,11.6v80.1c0,3.1-1.2,6-3.4,8.2-2.2,2.2-5.1,3.4-8.2,3.4-21.8,0-86,0-270.4.3-3.1,0-6-1.2-8.2-3.4-2.2-2.2-3.4-5.1-3.4-8.2v-82.3c0-3.1,1.2-6.1,3.4-8.2,2.2-2.2,5.2-3.4,8.3-3.3h4.9c0,0,0,0,0,0Z" />
                    </svg>
                  )}
                  <div style={{ position: 'absolute', left: '50%', top: '50%', width: '80%', transform: `translate(-50%, -50%) translate(${bubbleTextOffsetFinal[0]}px, ${bubbleTextOffsetFinal[1]}px) translateZ(0)`, fontSize: `${bubbleFontSizeFinalAdjusted}px`, textAlign: 'center', pointerEvents: 'auto', lineHeight: 1.35, color: '#fff', whiteSpace: 'pre-wrap', willChange: 'transform', WebkitFontSmoothing: 'antialiased' }}>
                    {isSmallBubbleMode ? primaryTextContent : bubbleText}
                  </div>
                </motion.div>
              )}
              {!isSmallBubbleMode && bubbleIndex === 1 && (
                <motion.div
                  key="bubble-1"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={(prevFamilyRef.current === 'primary' && prevShowRef.current && showBubble && prevIndexRef.current !== bubbleIndex) ? FAST_OUT : POP_OUT}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ position: 'relative', width: `${bubbleWidthFinalAdjusted}px`, height: `${bubbleSvgHeight}px`, transform: ' translateZ(0)', pointerEvents: 'auto' }}
                  onClick={(e) => { e.stopPropagation(); cycleBubble() }}
                >
                  <svg viewBox="0 0 307.1 161.5" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
                    <defs>
                      <style>{`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}</style>
                    </defs>
                    <path className="cls-1" d="M27.5,53.6c.7,0,1.3-.4,1.7-.9.4-.6.4-1.3,0-2-.1-.3-12.2-23.6-21.2-40.7,18.6,15.4,37.4,30.5,54.9,43.9.4.3.9.5,1.4.4,4.5-.4,121.1.3,228.7,1.1,6.3,0,11.5,5.2,11.5,11.6v80.1c0,3.1-1.2,6-3.4,8.2-2.2,2.2-5.1,3.4-8.2,3.4-21.8,0-86,0-270.4.3-3.1,0-6-1.2-8.2-3.4-2.2-2.2-3.4-5.1-3.4-8.2v-82.3c0-3.1,1.2-6.1,3.4-8.2,2.2-2.2,5.2-3.4,8.3-3.3h4.9c0,0,0,0,0,0Z" />
                  </svg>
                  <div style={{ position: 'absolute', left: '50%', top: '50%', width: '80%', transform: `translate(-50%, -50%) translate(${bubbleTextOffsetFinal[0]}px, ${bubbleTextOffsetFinal[1]}px) translateZ(0)`, fontSize: `${bubbleFontSizeFinalAdjusted}px`, textAlign: 'center', pointerEvents: 'auto', lineHeight: 1.35, color: '#fff', whiteSpace: 'pre-wrap', willChange: 'transform', WebkitFontSmoothing: 'antialiased' }}>
                    {bubbleText}
                  </div>
                </motion.div>
              )}
              {!isSmallBubbleMode && bubbleIndex === 2 && (
                <motion.div
                  key="bubble-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={(prevFamilyRef.current === 'primary' && prevShowRef.current && showBubble && prevIndexRef.current !== bubbleIndex) ? FAST_OUT : POP_OUT}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ position: 'relative', width: `${bubbleWidthFinalAdjusted}px`, height: `${bubbleSvgHeight}px`, transform: ' translateZ(0)', pointerEvents: 'auto' }}
                  onClick={(e) => { e.stopPropagation(); cycleBubble() }}
                >
                  <svg viewBox="0 0 307.1 161.5" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
                    <defs>
                      <style>{`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}</style>
                    </defs>
                    <path className="cls-1" d="M27.5,53.6c.7,0,1.3-.4,1.7-.9.4-.6.4-1.3,0-2-.1-.3-12.2-23.6-21.2-40.7,18.6,15.4,37.4,30.5,54.9,43.9.4.3.9.5,1.4.4,4.5-.4,121.1.3,228.7,1.1,6.3,0,11.5,5.2,11.5,11.6v80.1c0,3.1-1.2,6-3.4,8.2-2.2,2.2-5.1,3.4-8.2,3.4-21.8,0-86,0-270.4.3-3.1,0-6-1.2-8.2-3.4-2.2-2.2-3.4-5.1-3.4-8.2v-82.3c0-3.1,1.2-6.1,3.4-8.2,2.2-2.2,5.2-3.4,8.3-3.3h4.9c0,0,0,0,0,0Z" />
                  </svg>
                  <div style={{ position: 'absolute', left: '50%', top: '50%', width: '80%', transform: `translate(-50%, -50%) translate(${bubbleTextOffsetFinal[0]}px, ${bubbleTextOffsetFinal[1]}px) translateZ(0)`, fontSize: `${bubbleFontSizeFinalAdjusted}px`, textAlign: 'center', pointerEvents: 'auto', lineHeight: 1.35, color: '#fff', whiteSpace: 'pre-wrap', willChange: 'transform', WebkitFontSmoothing: 'antialiased' }}>
                    {BUBBLE_DEFAULTS.text2}
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </Html>
      )}

      {/* Alternate bubble wrapper – only active for indices 3-4 */}
      {/* Hide ALL bubbles for tall screens (1410px+) */}
      {vh < 1410 && !isSmallBubbleMode && bubbleIndex >= 3 && (
      <Html position={altBubblePosFinalAdjusted} center sprite zIndexRange={[60, 100]}>
        <AnimatePresence mode="wait" initial>
          {showBubble && bubbleIndex === 3 && (
            <motion.div
              key="bubble-3"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={(prevFamilyRef.current === 'alt' && prevShowRef.current && showBubble && prevIndexRef.current !== bubbleIndex) ? FAST_OUT : POP_OUT}
              transition={POP_IN}
              style={{ position: 'relative', width: `${altBubbleWidthFinalAdjusted}px`, height: `${altBubbleSvgHeight}px`, transform: ' translateZ(0)', pointerEvents: 'auto' }}
              
              onClick={(e) => { e.stopPropagation(); cycleBubble(); }}
            >
              <svg viewBox="0 0 287.5 162" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
                <defs>
                  <style>{`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}</style>
                </defs>
                <path className="cls-1" d="M264.4,110.6c-.7,0-1.3.4-1.6,1-.4.6-.4,1.4,0,2,.1.3,11.6,24.4,20.1,42.1-17.6-16-35.5-31.6-52.1-45.5-.4-.3-.8-.5-1.3-.4-4.3.4-114.9-.3-217-1.1-6,0-10.9-5.4-10.9-12V13.8c0-3.2,1.2-6.2,3.2-8.5,2.1-2.3,4.8-3.5,7.8-3.5,20.7,0,81.6,0,256.6-.3,3,0,5.7,1.2,7.8,3.5,2.1,2.3,3.2,5.3,3.2,8.5v85.2c0,3.2-1.1,6.3-3.2,8.5-2.1,2.3-4.9,3.5-7.9,3.5h-4.6c0,0,0,0,0,0Z" />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: '80%',
                  transform: `translate(-50%, -50%) translate(${altBubbleTextOffsetFinal[0]}px, ${altBubbleTextOffsetFinal[1]}px) translateZ(0)`,
                  fontSize: `${altBubbleFontSizeFinalAdjusted}px`,
                  textAlign: 'center',
                  pointerEvents: 'auto',
                  lineHeight: 1.35,
                  color: '#fff',
                  whiteSpace: 'pre-wrap',
                  willChange: 'transform',
                  WebkitFontSmoothing: 'antialiased'
                }}
              >
                {altBubbleText}
              </div>
            </motion.div>
          )}

          {/* Bubble 4 (reuse bubble2.svg shape with different text) */}
          {showBubble && bubbleIndex === 4 && (
            <motion.div
              key="bubble-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={(prevFamilyRef.current === 'alt' && prevShowRef.current && showBubble && prevIndexRef.current !== bubbleIndex) ? FAST_OUT : POP_OUT}
              transition={POP_IN}
              style={{ position: 'relative', width: `${altBubbleWidthFinalAdjusted}px`, height: `${altBubbleSvgHeight}px`, transform: ' translateZ(0)', pointerEvents: 'auto' }}
              
              onClick={(e) => { e.stopPropagation(); cycleBubble(); }}
            >
              <svg viewBox="0 0 287.5 162" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
                <defs>
                  <style>{`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}</style>
                </defs>
                <path className="cls-1" d="M264.4,110.6c-.7,0-1.3.4-1.6,1-.4.6-.4,1.4,0,2,.1.3,11.6,24.4,20.1,42.1-17.6-16-35.5-31.6-52.1-45.5-.4-.3-.8-.5-1.3-.4-4.3.4-114.9-.3-217-1.1-6,0-10.9-5.4-10.9-12V13.8c0-3.2,1.2-6.2,3.2-8.5,2.1-2.3,4.8-3.5,7.8-3.5,20.7,0,81.6,0,256.6-.3,3,0,5.7,1.2,7.8,3.5,2.1,2.3,3.2,5.3,3.2,8.5v85.2c0,3.2-1.1,6.3-3.2,8.5-2.1,2.3-4.9,3.5-7.9,3.5h-4.6c0,0,0,0,0,0Z" />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: '80%',
                  transform: `translate(-50%, -50%) translate(${altBubbleTextOffsetFinal[0]}px, ${altBubbleTextOffsetFinal[1]}px) translateZ(0)`,
                  fontSize: `${altBubbleFontSizeFinalAdjusted}px`,
                  textAlign: 'center',
                  pointerEvents: 'auto',
                  lineHeight: 1.35,
                  color: '#fff',
                  whiteSpace: 'pre-wrap',
                  willChange: 'transform',
                  WebkitFontSmoothing: 'antialiased'
                }}
              >
                {altBubbleText2}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Html>
      )}

      {/* Bubble5 wrapper for indices 5-6 */}
      {/* Hide ALL bubbles for tall screens (1410px+) */}
      {vh < 1410 && !isSmallBubbleMode && bubbleIndex >=5 && (
      <Html position={alt2BubblePosFinalAdjusted} center sprite zIndexRange={[60,100]}>
        <AnimatePresence mode="wait" initial>
          {showBubble && bubbleIndex === 5 && (
            <motion.div key="bubble-5" initial={{scale:0}} animate={{scale:1}} exit={(prevFamilyRef.current === 'alt2' && prevShowRef.current && showBubble) ? FAST_OUT : POP_OUT} transition={POP_IN} style={{position:'relative',width:`${alt2BubbleWidthFinalAdjusted}px`,height:`${alt2BubbleSvgHeight}px`,transform:' translateZ(0)', pointerEvents: 'auto'}} onClick={e=>{e.stopPropagation();cycleBubble();}}>
              <svg viewBox="0 0 278.3 156.6" xmlns="http://www.w3.org/2000/svg" style={{position:'absolute',inset:0,width:'100%',height:'100%'}} aria-hidden>
                <defs><style>{`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}</style></defs>
                <path className="cls-1" d="M255.8,49.8c-.6,0-1.2-.4-1.6-.9-.3-.6-.4-1.3,0-2,.1-.3,11.2-23.5,19.5-40.6-17,15.4-34.3,30.5-50.4,43.9-.4.3-.8.4-1.3.4-4.1-.4-111.2.3-210,1.1-5.8,0-10.5,5.2-10.5,11.6v80c0,3.1,1.1,6,3.1,8.2,2,2.2,4.6,3.4,7.5,3.4,20,0,78.9,0,248.2.3,2.9,0,5.5-1.2,7.5-3.4,2-2.2,3.1-5.1,3.1-8.2V61.4c0-3.1-1.1-6-3.1-8.2-2-2.2-4.8-3.4-7.6-3.3h-4.5c0,0,0,0,0,0Z"/>
              </svg>
              <div style={{position:'absolute',left:'50%',top:'50%',width:'80%',transform:`translate(-50%,-50%) translate(${alt2BubbleTextOffsetFinal[0]}px,${alt2BubbleTextOffsetFinal[1]}px) translateZ(0)`,fontSize:`${alt2BubbleFontSizeFinalAdjusted}px`,textAlign:'center',pointerEvents:'auto',lineHeight:1.35,color:'#fff',whiteSpace:'pre-wrap',willChange:'transform',WebkitFontSmoothing:'antialiased'}}>{alt2BubbleTextA}</div>
            </motion.div>
          )}
          {showBubble && bubbleIndex===6 && (
            <motion.div key="bubble-6" initial={{scale:0}} animate={{scale:1}} exit={(prevFamilyRef.current === 'alt2' && prevShowRef.current && showBubble && prevIndexRef.current !== bubbleIndex) ? FAST_OUT : POP_OUT} transition={POP_IN} style={{position:'relative',width:`${alt2BubbleWidthFinalAdjusted}px`,height:`${alt2BubbleSvgHeight}px`,transform:' translateZ(0)', pointerEvents: 'auto'}} onClick={e=>{e.stopPropagation();cycleBubble();}}>
              <svg viewBox="0 0 278.3 156.6" xmlns="http://www.w3.org/2000/svg" style={{position:'absolute',inset:0,width:'100%',height:'100%'}} aria-hidden>
                <defs><style>{`.cls-1{fill:rgba(24,24,27,0.7);stroke:#00fbff;stroke-miterlimit:10;stroke-width:3px;}`}</style></defs>
                <path className="cls-1" d="M255.8,49.8c-.6,0-1.2-.4-1.6-.9-.3-.6-.4-1.3,0-2,.1-.3,11.2-23.5,19.5-40.6-17,15.4-34.3,30.5-50.4,43.9-.4.3-.8.4-1.3.4-4.1-.4-111.2.3-210,1.1-5.8,0-10.5,5.2-10.5,11.6v80c0,3.1,1.1,6,3.1,8.2,2,2.2,4.6,3.4,7.5,3.4,20,0,78.9,0,248.2.3,2.9,0,5.5-1.2,7.5-3.4,2-2.2,3.1-5.1,3.1-8.2V61.4c0-3.1-1.1-6-3.1-8.2-2-2.2-4.8-3.4-7.6-3.3h-4.5c0,0,0,0,0,0Z"/>
              </svg>
              <div style={{position:'absolute',left:'50%',top:'50%',width:'80%',transform:`translate(-50%,-50%) translate(${alt2BubbleTextOffsetFinal[0]}px,${alt2BubbleTextOffsetFinal[1]}px) translateZ(0)`,fontSize:`${alt2BubbleFontSizeFinalAdjusted}px`,textAlign:'center',pointerEvents:'auto',lineHeight:1.35,color:'#fff',whiteSpace:'pre-wrap',willChange:'transform',WebkitFontSmoothing:'antialiased'}}>{alt2BubbleTextB}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </Html>
      )}
    </group>
  )
}

// Skip first N frames after tab becomes visible and reset Three clock to avoid huge delta
function VisibilityGrace({ frames = 20, dprFactor = 0.6 }: { frames?: number; dprFactor?: number }) {
  const { clock, gl } = useThree()
  const skip = useRef(0)
  const originalDpr = useRef(gl.getPixelRatio())

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        clock.stop()
      } else {
        clock.elapsedTime = 0
        clock.start()
        skip.current = frames
        // Save renderer DPR for restore
        const r = gl as THREE.WebGLRenderer & { __targetDpr?: number }
        originalDpr.current = r.__targetDpr ?? gl.getPixelRatio()
        gl.setPixelRatio(originalDpr.current * dprFactor)
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [clock, frames, dprFactor, gl])

  useFrame(() => {
    if (skip.current > 0) {
      skip.current -= 1
      if (skip.current === 0) {
        gl.setPixelRatio(originalDpr.current)
      }
      return null
    }
    // Production: omit frame delta logging
    return null
  }, -1)
  return null
}

interface NarutoRunSettings {
  enabled: boolean
  velocityThreshold: number
  idleDelay: number
  armAngleX: number
  armAngleZ: number
  transitionDuration: number
  lerpSpeed: number
  returnLerpSpeed: number
  useEasing: boolean
  easingStrength: number
}

interface AntennaSettings {
  enabled: boolean
  velocityThreshold: number
  idleDelay: number
  antennaAngleX: number
  antennaAngleY: number
  antennaAngleZ: number
  transitionDuration: number
  lerpSpeed: number
  returnLerpSpeed: number
  useEasing: boolean
  easingStrength: number
}

interface SceneProps {
  // Robot refs
  targetYRef: React.MutableRefObject<number>
  aboutMix?: number
  yawRef: React.MutableRefObject<number>
  pitchRef: React.MutableRefObject<number>
  rollRef: React.MutableRefObject<number>
  scaleRef: React.MutableRefObject<number>
  yBaseRef: React.MutableRefObject<number>
  bobAmpRef: React.MutableRefObject<number>
  bobFreqRef: React.MutableRefObject<number>
  
  // Camera refs
  targetCamXRef: React.MutableRefObject<number>
  targetCamYRef: React.MutableRefObject<number>
  targetCamZRef: React.MutableRefObject<number>
  targetFovRef: React.MutableRefObject<number>
  targetTargetXRef: React.MutableRefObject<number>
  targetTargetYRef: React.MutableRefObject<number>
  targetTargetZRef: React.MutableRefObject<number>
  targetSmoothingRef: React.MutableRefObject<number>
  showSpeechBubble: boolean
  bubbleExitOnHide?: boolean
  bubblePosition: [number, number, number]
  bubbleSvgWidth: number
  bubbleText: string
  bubbleTextOffset: [number, number]
  bubbleFontSize: number
  altBubblePosition: [number, number, number]
  altBubbleSvgWidth: number
  altBubbleText: string
  altBubbleText2: string
  altBubbleTextOffset: [number, number]
  altBubbleFontSize: number
  alt2BubblePosition: [number, number, number]
  alt2BubbleSvgWidth: number
  alt2BubbleTextA: string
  alt2BubbleTextB: string
  alt2BubbleTextOffset: [number, number]
  alt2BubbleFontSize: number
  // Naruto run settings
  narutoSettings: NarutoRunSettings
  // Antenna animation settings
  antennaSettings: AntennaSettings
  // Click area settings
  clickBoxSettings: {
    x: number
    y: number
    z: number
    width: number
    height: number
    outline?: boolean
  }
  // Tail removed for now – will be replaced by external SVG
  // Section blends
  wavesMix?: number
  servicesMix?: number
}

const SceneComponent = memo(function Scene({
  // Robot refs
  targetYRef,
  aboutMix = 0,
  yawRef,
  pitchRef,
  rollRef,
  scaleRef,
  yBaseRef,
  bobAmpRef,
  bobFreqRef,

  // Camera refs
  targetCamXRef,
  targetCamYRef,
  targetCamZRef,
  targetFovRef,
  targetTargetXRef,
  targetTargetYRef,
  targetTargetZRef,
  targetSmoothingRef,
  showSpeechBubble,
  bubbleExitOnHide = false,
  bubblePosition,
  bubbleSvgWidth,
  bubbleText,
  bubbleTextOffset,
  bubbleFontSize,
  altBubblePosition,
  altBubbleSvgWidth,
  altBubbleText,
  altBubbleText2,
  altBubbleTextOffset,
  altBubbleFontSize,
  alt2BubblePosition,
  alt2BubbleSvgWidth,
  alt2BubbleTextA,
  alt2BubbleTextB,
  alt2BubbleTextOffset,
  alt2BubbleFontSize,
  narutoSettings,
  antennaSettings,
  clickBoxSettings,
  wavesMix = 0,
  servicesMix = 0
}: SceneProps) {
  // Store WebGL context for visibility handling
  const glRef = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  // Bloom master toggle (disabled but code retained for later use)
  const BLOOM_ENABLED = false

  // On tab visibility return, softly recompile shaders to avoid hitching
  useEffect(() => {
    const handleVis = () => {
      const gl = glRef.current
      if (!gl) return
      if (!document.hidden) {
        const scn = sceneRef.current
        const cam = cameraRef.current
        if (scn && cam) {
          setTimeout(() => {
            if ((gl as unknown as { compile?: (s: THREE.Scene, c: THREE.Camera) => void }).compile) {
              ;(gl as unknown as { compile: (s: THREE.Scene, c: THREE.Camera) => void }).compile(scn, cam as unknown as THREE.Camera)
            }
          }, 150)
        }
      }
    }
    document.addEventListener('visibilitychange', handleVis)
    return () => document.removeEventListener('visibilitychange', handleVis)
  }, [])

  const canvasTree = (
    <div className="absolute inset-0" style={{ pointerEvents: 'none' }}>
      <Canvas
        style={{ pointerEvents: 'none' }}
        shadows
        dpr={1.1}
        camera={{ position: [-0.9, 0.0, 6.0], fov: 43, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl, scene, camera }) => {
          glRef.current = gl
          sceneRef.current = scene
          cameraRef.current = camera

          const renderer = gl as THREE.WebGLRenderer & { __targetDpr?: number }
          // Neutral tone mapping for faithful colors (matches GLTF editor Neutral)
          renderer.toneMapping = THREE.NeutralToneMapping
          renderer.toneMappingExposure = 1.0
          // Ensure correct color space
          renderer.outputColorSpace = THREE.SRGBColorSpace
          // Respect Canvas DPR (no forced reduction); remember it for restore after visibility grace
          renderer.__targetDpr = gl.getPixelRatio()
          // Disable shadows for static performance test
          renderer.shadowMap.enabled = false

          // Pre-compile materials & programs once the scene is loaded to avoid
          // shader compilation hitches during the first interaction.
          // This is safe because all assets are preloaded below using <Preload all />
          setTimeout(() => {
            if (gl.compile) gl.compile(scene, camera)
            // Clear any environment map to avoid color shifts from HDR lighting
            scene.environment = null
          }, 0)
        }}
      >
        <VisibilityGrace frames={20} dprFactor={0.85} />
        <CameraRig 
          camXRef={targetCamXRef}
          camYRef={targetCamYRef}
          camZRef={targetCamZRef}
          fovRef={targetFovRef}
          targetXRef={targetTargetXRef}
          targetYRef={targetTargetYRef}
          targetZRef={targetTargetZRef}
          smoothingRef={targetSmoothingRef}
        />
        <Suspense fallback={null}>
          <SceneLighting />
          <FloatingRobot 
            targetYRef={targetYRef}
            aboutMix={aboutMix}
            wavesMix={wavesMix}
            servicesMix={servicesMix}
            yawRef={yawRef}
            pitchRef={pitchRef}
            rollRef={rollRef}
            scaleRef={scaleRef}
            yBaseRef={yBaseRef}
            bobAmpRef={bobAmpRef}
            bobFreqRef={bobFreqRef}
            showBubble={showSpeechBubble}
            bubbleExitOnHide={bubbleExitOnHide}
            bubblePosition={bubblePosition}
            bubbleSvgWidth={bubbleSvgWidth}
            bubbleText={bubbleText}
            bubbleTextOffset={bubbleTextOffset}
            bubbleFontSize={bubbleFontSize}
            altBubblePosition={altBubblePosition}
            altBubbleSvgWidth={altBubbleSvgWidth}
            altBubbleText={altBubbleText}
            altBubbleText2={altBubbleText2}
            altBubbleTextOffset={altBubbleTextOffset}
            altBubbleFontSize={altBubbleFontSize}
            alt2BubblePosition={alt2BubblePosition}
            alt2BubbleSvgWidth={alt2BubbleSvgWidth}
            alt2BubbleTextA={alt2BubbleTextA}
            alt2BubbleTextB={alt2BubbleTextB}
            alt2BubbleTextOffset={alt2BubbleTextOffset}
            alt2BubbleFontSize={alt2BubbleFontSize}
            narutoSettings={narutoSettings}
            antennaSettings={antennaSettings}
            clickBoxSettings={clickBoxSettings}
          />
        </Suspense>
        {/* Bloom post-processing (disabled via toggle, code retained) */}
        {BLOOM_ENABLED && (
          <EffectComposer>
            <Bloom 
              intensity={0.3}
              luminanceThreshold={0.1}
              luminanceSmoothing={0.2}
              mipmapBlur={true}
            />
          </EffectComposer>
        )}
        {/* Preload all assets & textures and compile materials */}
        <Preload all />
      </Canvas>
    </div>
  )

  // Render inside StageLayer (fixed, non-transformed) so it stays stable but participates in app z-order.
  return canvasTree
})

SceneComponent.displayName = 'Scene'

export { SceneComponent as Scene }

// Preload the main robot GLB to contribute to global loader progress
useGLTF.preload(new URL('./aja1.glb', import.meta.url).href)
