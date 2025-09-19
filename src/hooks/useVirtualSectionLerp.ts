import { useEffect } from 'react'
import * as THREE from 'three'
import { useVirtualScroll } from '../store/virtualScroll'
import { SECTION_IDS, SECTION_STATES } from '../constants'
import { SERVICES_TARGET } from '../constants/sections'
import { ROBOT_RESPONSIVE, WAVES_ROBOT_RESPONSIVE, SERVICES_ROBOT_RESPONSIVE, getBreakpointBand, getTransitionVisThreshold, getAboutRobotValues, SECTION_DETECTION_TUNING } from '../constants'
import { getStageSize } from '../utils/dom'
import type { DebugState, SectionState } from '../types'

interface LerpRefs {
  // Camera refs
  camXRef: React.MutableRefObject<number>
  camYRef: React.MutableRefObject<number>
  camZRef: React.MutableRefObject<number>
  fovRef: React.MutableRefObject<number>
  lookXRef: React.MutableRefObject<number>
  lookYRef: React.MutableRefObject<number>
  lookZRef: React.MutableRefObject<number>
  smoothingRef: React.MutableRefObject<number>

  // Robot refs
  yawRef: React.MutableRefObject<number>
  pitchRef: React.MutableRefObject<number>
  rollRef: React.MutableRefObject<number>
  scaleRef: React.MutableRefObject<number>
  baseXRef: React.MutableRefObject<number>
  yBaseRef: React.MutableRefObject<number>

  // Debug (optional)
  debugStateRef?: React.MutableRefObject<DebugState>
  // Section callback (optional)
  setCurrentSection?: (id: string) => void
  // Optional: report About section blend (0..1) so consumers can pre-apply About responsiveness during approach/exit
  setAboutMix?: (mix: number) => void
  // Optional: report Waves section blend (0..1)
  setWavesMix?: (mix: number) => void
  // Optional: report Services section blend (0..1) prior to downscroll takeover
  setServicesMix?: (mix: number) => void
}

export function useVirtualSectionLerp(
  refs: LerpRefs,
  { enabled, manualOverride }: { enabled: boolean; manualOverride: boolean }
) {
  useEffect(() => {
    if (!enabled) return
    const store = useVirtualScroll
    // Kept for backwards-compatibility if used elsewhere; not used directly since thresholds are resolved from responsive constants

    const apply = () => {
      const { y, viewportHeight } = store.getState()
      if (manualOverride) return

      // Determine visible sections by ID presence
      const existingSections = SECTION_IDS.filter(id => document.getElementById(id))
      const elements = existingSections
        .map((id) => document.getElementById(id))
        .filter(Boolean) as HTMLElement[]
      if (elements.length === 0) return

      // Use layout offsetTop (stable under transforms) relative to the scrolling content
      const tops = elements.map(el => el.offsetTop)
      const vpH = viewportHeight || window.innerHeight
      // Top-anchored ruler: use top of viewport as the progress anchor
      const viewportTop = y

      // Find current segment index anchored to viewport top
      let index = 0
      for (let i = 0; i < tops.length - 1; i += 1) {
        if (viewportTop >= tops[i] && viewportTop < tops[i + 1]) {
          index = i
          break
        }
        if (viewportTop >= tops[tops.length - 1]) {
          index = tops.length - 2 >= 0 ? tops.length - 2 : 0
        }
      }

      // Advance across multiple transitions if tall viewport already satisfies
      // later section visibility thresholds (e.g., About→Waves→Services),
      // controlled by SECTION_DETECTION_TUNING.
      let activeIdx = index
      const vpStart = viewportTop
      const vpEnd = viewportTop + vpH
      let hops = 0
      while (SECTION_DETECTION_TUNING.allowMultiAdvance && activeIdx < elements.length - 1 && hops < SECTION_DETECTION_TUNING.maxAdvanceHops) {
        const nextIdxTest = Math.min(activeIdx + 1, elements.length - 1)
        const nStartTest = tops[nextIdxTest]
        const nEndTest = tops[nextIdxTest + 1] ?? (nStartTest + vpH)
        const overlapTest = Math.max(0, Math.min(vpEnd, nEndTest) - Math.max(vpStart, nStartTest))
        const nLenTest = Math.max(1, nEndTest - nStartTest)
        const nVisTest = overlapTest / nLenTest
        // Only advance when the intermediate section passes the configured visibility
        const thresholdTest = Math.max(0, Math.min(1, SECTION_DETECTION_TUNING.advanceVisibility))
        if (nVisTest >= thresholdTest) {
          // We can progress into the next pair; continue scanning forward
          activeIdx += 1
          hops += 1
          continue
        }
        break
      }

      // Compute local progress for the active pair
      const start = tops[activeIdx]
      const end = tops[activeIdx + 1] ?? (start + vpH)
      const local = THREE.MathUtils.clamp((viewportTop - start) / Math.max(1, end - start), 0, 1)

      const curId = existingSections[activeIdx] || 'home'
      const nextId = existingSections[Math.min(activeIdx + 1, elements.length - 1)] || curId
      const cur = SECTION_STATES[curId] || SECTION_STATES.home
      let nxt: SectionState = SECTION_STATES[nextId] || cur

      // Provide centralized target for 'services' from constants
      if (nextId === 'services') nxt = SERVICES_TARGET

      // Single-driver architecture: skip applying section lerp inside 'services'
      if (curId === 'services') {
        if (refs.setAboutMix) refs.setAboutMix(0)
        if (refs.setWavesMix) refs.setWavesMix(0)
        if (refs.setServicesMix) refs.setServicesMix(1)
        if (refs.debugStateRef) {
          const progress = elements.length > 1
            ? THREE.MathUtils.clamp((index + local) / (elements.length - 1), 0, 1)
            : 0
          refs.debugStateRef.current = {
            scrollTop: y,
            viewportCenter: y + vpH / 2,
            index,
            local,
            progress,
            yMapped: 0,
            sectionId: curId
          }
        }
        if (refs.setCurrentSection) refs.setCurrentSection(curId)
        return
      }

      // Start blending at max(midpoint, visibility threshold of next section)
      const lerp = THREE.MathUtils.lerp
      const midpointStart = Math.max(0, Math.min(1, SECTION_DETECTION_TUNING.midpointBlendStart))
      let tInterp = local >= midpointStart ? (local - midpointStart) / Math.max(1e-6, 1 - midpointStart) : 0
      const nextIdx = Math.min(activeIdx + 1, elements.length - 1)
      const nStart = tops[nextIdx]
      const nEnd = tops[nextIdx + 1] ?? (nStart + vpH)
      const overlap = Math.max(0, Math.min(vpEnd, nEnd) - Math.max(vpStart, nStart))
      const nLen = Math.max(1, nEnd - nStart)
      const nVis = overlap / nLen
      // Resolve effective threshold from responsive constants and tuning overrides
      const baseThreshold = getTransitionVisThreshold(curId, nextId)
      let scaled = baseThreshold * SECTION_DETECTION_TUNING.visibilityThresholdScale + SECTION_DETECTION_TUNING.visibilityThresholdOffset
      if (curId === 'waves' && nextId === 'services' && typeof SECTION_DETECTION_TUNING.wavesToServicesVisThreshold === 'number') {
        scaled = SECTION_DETECTION_TUNING.wavesToServicesVisThreshold
      }
      const effectiveVisThreshold = THREE.MathUtils.clamp(scaled, 0, 1)
      const visBlend = THREE.MathUtils.clamp((nVis - effectiveVisThreshold) / Math.max(1e-6, 1 - effectiveVisThreshold), 0, 1)
      tInterp = Math.max(tInterp, visBlend)

      // Compute section blends so consumers (e.g., Scene) can gradually apply section-specific responsive adjustments
      if (refs.setAboutMix) {
        const approachingAbout = nextId === 'about' && curId !== 'about'
        const leavingAbout = curId === 'about' && nextId !== 'about'
        const aboutMix = approachingAbout ? tInterp : (leavingAbout ? (1 - tInterp) : (curId === 'about' ? 1 : 0))
        refs.setAboutMix(THREE.MathUtils.clamp(aboutMix, 0, 1))
      }
      if (refs.setWavesMix) {
        const approachingWaves = nextId === 'waves' && curId !== 'waves'
        const leavingWaves = curId === 'waves' && nextId !== 'waves'
        const wavesMix = approachingWaves ? tInterp : (leavingWaves ? (1 - tInterp) : (curId === 'waves' ? 1 : 0))
        refs.setWavesMix(THREE.MathUtils.clamp(wavesMix, 0, 1))
      }
      if (refs.setServicesMix) {
        // curId cannot be 'services' here (handled above), so only handle the approach case
        const servicesMix = nextId === 'services' ? tInterp : 0
        refs.setServicesMix(THREE.MathUtils.clamp(servicesMix, 0, 1))
      }
      // Camera targets
      refs.camXRef.current = lerp(cur.camera.camX, nxt.camera.camX, tInterp)
      refs.camYRef.current = lerp(cur.camera.camY, nxt.camera.camY, tInterp)
      refs.camZRef.current = lerp(cur.camera.camZ, nxt.camera.camZ, tInterp)
      // Smoothly blend FOV between sections to avoid abrupt zoom changes
      refs.fovRef.current = lerp(cur.camera.fov, nxt.camera.fov, tInterp)
      refs.lookXRef.current = lerp(cur.camera.targetX, nxt.camera.targetX, tInterp)
      refs.lookYRef.current = lerp(cur.camera.targetY, nxt.camera.targetY, tInterp)
      refs.lookZRef.current = lerp(cur.camera.targetZ, nxt.camera.targetZ, tInterp)
      refs.smoothingRef.current = cur.camera.smoothing

      // Robot targets
      // Base yaw interpolation between sections
      const baseYaw = lerp(cur.robot.yaw, nxt.robot.yaw, tInterp)
      // Apply section-specific yaw offsets with their respective mixes
      const vwYaw = typeof window !== 'undefined' ? getStageSize().width : 1920
      const vhYaw = typeof window !== 'undefined' ? window.innerHeight : 700
      const bandYaw = getBreakpointBand(vwYaw)
      // Use exclusive tall height yaw offset for 1410px+ screens
      const aboutYawValues = getAboutRobotValues(vwYaw, vhYaw)
      const aboutYawOffset = aboutYawValues.yawOffset || 0
      const wavesYawOffset = WAVES_ROBOT_RESPONSIVE.yawOffset[bandYaw] || 0
      const servicesYawOffset = SERVICES_ROBOT_RESPONSIVE.yawOffset[bandYaw] || 0
      const approachingAboutYaw = nextId === 'about' && curId !== 'about'
      const leavingAboutYaw = curId === 'about' && nextId !== 'about'
      const aboutMixYaw = approachingAboutYaw ? tInterp : (leavingAboutYaw ? (1 - tInterp) : (curId === 'about' ? 1 : 0))
      const approachingWavesYaw = nextId === 'waves' && curId !== 'waves'
      const leavingWavesYaw = curId === 'waves' && nextId !== 'waves'
      const wavesMixYaw = approachingWavesYaw ? tInterp : (leavingWavesYaw ? (1 - tInterp) : (curId === 'waves' ? 1 : 0))
      // curId cannot be 'services' here (handled above), so only apply yaw offset when approaching services
      const servicesMixYaw = nextId === 'services' ? tInterp : 0
      // For About section on small widths, keep yaw fixed to About base + responsive offset
      const isSmallWidth = bandYaw === 'xxs' || bandYaw === 'xs' || bandYaw === 'sx'
      if (curId === 'about' && isSmallWidth) {
        refs.yawRef.current = aboutYawOffset
      } else {
        refs.yawRef.current = baseYaw + aboutYawOffset * aboutMixYaw + wavesYawOffset * wavesMixYaw + servicesYawOffset * servicesMixYaw
      }
      refs.pitchRef.current = lerp(cur.robot.pitch, nxt.robot.pitch, tInterp)
      refs.rollRef.current = lerp(cur.robot.roll, nxt.robot.roll, tInterp)
      const baseScale = lerp(cur.robot.scale, nxt.robot.scale, tInterp)
      const vw = typeof window !== 'undefined' ? getStageSize().width : 1920
      const band = getBreakpointBand(vw)
      const scaleFactor = ROBOT_RESPONSIVE.scale[band]
      refs.scaleRef.current = baseScale * scaleFactor
      const xMobileOffset = ROBOT_RESPONSIVE.xOffset[band]
      refs.baseXRef.current = lerp(cur.robot.baseX, nxt.robot.baseX, tInterp) + xMobileOffset
      const yMobileOffset = ROBOT_RESPONSIVE.yOffset[band]
      refs.yBaseRef.current = lerp(cur.robot.yBase, nxt.robot.yBase, tInterp) + yMobileOffset

      if (refs.debugStateRef) {
        const progress = elements.length > 1
          ? THREE.MathUtils.clamp((activeIdx + local) / (elements.length - 1), 0, 1)
          : 0
        refs.debugStateRef.current = {
          scrollTop: y,
          viewportCenter: y + vpH / 2,
          index: activeIdx,
          local,
          progress,
          yMapped: 0,
          // Keep current section anchored to activeIdx if configured
          sectionId: SECTION_DETECTION_TUNING.anchorReportedCurrent ? curId : (nVis >= effectiveVisThreshold ? nextId : curId),
          nextSectionId: nextId,
          tInterp,
          anchorY: viewportTop
        }
      }

      if (refs.setCurrentSection) {
        // Report according to tuning
        refs.setCurrentSection(SECTION_DETECTION_TUNING.anchorReportedCurrent ? curId : (nVis >= effectiveVisThreshold ? nextId : curId))
      }
    }

    apply()
    const unsub = store.subscribe(apply)
    return () => unsub()
  }, [enabled, manualOverride, refs])
}


