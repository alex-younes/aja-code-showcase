import React, { memo } from 'react'
import type { DebugState } from '../../types'
import { ABOUT_ROBOT_RESPONSIVE, WAVES_ROBOT_RESPONSIVE, SERVICES_ROBOT_RESPONSIVE, getBreakpointBand, getHeightFovMultiplier, getInterpolatedResponsiveValue, getHeightBubbleMultipliers, SECTION_IDS } from '../../constants'
import { getStageSize } from '../../utils/dom'

interface DebugUIProps {
  showDebug: boolean
  fps: number
  currentSection: string
  debugStateRef: React.MutableRefObject<DebugState>
  progressRef: React.MutableRefObject<number>
  camXRef: React.MutableRefObject<number>
  camYRef: React.MutableRefObject<number>
  camZRef: React.MutableRefObject<number>
  fovRef: React.MutableRefObject<number>
  lookXRef: React.MutableRefObject<number>
  lookYRef: React.MutableRefObject<number>
  lookZRef: React.MutableRefObject<number>
  smoothingRef: React.MutableRefObject<number>
  yawRef: React.MutableRefObject<number>
  pitchRef: React.MutableRefObject<number>
  rollRef: React.MutableRefObject<number>
  scaleRef: React.MutableRefObject<number>
  baseXRef: React.MutableRefObject<number>
  yBaseRef: React.MutableRefObject<number>
  manualOverride: boolean
  // Debug scale blends
  aboutMix?: number
  wavesMix?: number
  servicesMix?: number
}

const DebugUIComponent = memo(function DebugUI({
  showDebug,
  fps,
  currentSection,
  debugStateRef,
  progressRef,
  yawRef,
  pitchRef,
  rollRef,
  scaleRef,
  aboutMix = 0,
  wavesMix = 0,
  servicesMix = 0
}: DebugUIProps) {
  if (!showDebug) return null
  const ds = debugStateRef.current
  const pr = progressRef.current
  
  // Calculate scale blends like in Scene.tsx
  const vw = typeof window !== 'undefined' ? getStageSize().width : 1920
  const vh = typeof window !== 'undefined' ? window.innerHeight : 700
  const band = getBreakpointBand(vw)
  const aboutScaleTarget = ABOUT_ROBOT_RESPONSIVE.scale[band]
  const aboutScaleBlend = 1 + (aboutScaleTarget - 1) * Math.max(0, Math.min(1, aboutMix))
  const wavesScaleTarget = WAVES_ROBOT_RESPONSIVE.scale[band]
  const wavesScaleBlend = 1 + (wavesScaleTarget - 1) * Math.max(0, Math.min(1, wavesMix))
  const servicesScaleTarget = SERVICES_ROBOT_RESPONSIVE.scale[band]
  const servicesScaleBlend = 1 + (servicesScaleTarget - 1) * Math.max(0, Math.min(1, servicesMix))
  const finalScaleMultiplier = aboutScaleBlend * wavesScaleBlend * servicesScaleBlend
  const finalScale = scaleRef.current * finalScaleMultiplier
  
  // Height FOV adjustment debugging
  const heightFovMultiplier = getHeightFovMultiplier(vh)
  
  // About xOffset interpolation debugging
  const aboutXOffsetRaw = ABOUT_ROBOT_RESPONSIVE.xOffset[band]
  const aboutXOffsetInterpolated = getInterpolatedResponsiveValue(ABOUT_ROBOT_RESPONSIVE, vw, 'xOffset')
  
  // Bubble height adjustments debugging
  const bubbleMultipliers = getHeightBubbleMultipliers(vh)
  
  // Section detection diagnostics (computed here so no hook edits required)
  let detect = {
    existing: [] as string[],
    tops: [] as number[],
    vpStart: 0,
    vpEnd: 0,
    nStart: 0,
    nEnd: 0,
    overlapPx: 0,
    nLenPx: 1,
    nVis: 0,
    servicesExists: false
  }
  try {
    const y = Number(ds?.scrollTop ?? 0)
    const existing = SECTION_IDS.filter(id => typeof document !== 'undefined' && document.getElementById(id))
    const els = existing.map(id => document.getElementById(id)!).filter(Boolean) as HTMLElement[]
    const tops = els.map(el => el.offsetTop)
    let idx = 0
    for (let i = 0; i < tops.length; i += 1) { if (y >= tops[i]) idx = i }
    const vpStart = y
    const vpEnd = y + vh
    const nextIdx = Math.min(idx + 1, els.length - 1)
    const nStart = tops[nextIdx] ?? 0
    const nEnd = tops[nextIdx + 1] ?? (nStart + vh)
    const overlapPx = Math.max(0, Math.min(vpEnd, nEnd) - Math.max(vpStart, nStart))
    const nLenPx = Math.max(1, nEnd - nStart)
    const nVis = overlapPx / nLenPx
    const servicesExists = Boolean(typeof document !== 'undefined' && document.getElementById('services'))
    detect = { existing, tops, vpStart, vpEnd, nStart, nEnd, overlapPx, nLenPx, nVis, servicesExists }
  } catch {
    // ignore
  }
  
  return (
    <div className="pointer-events-none fixed top-3 left-3 z-60 rounded-md bg-black/75 text-white text-xs p-2 leading-5">
      <div>FPS: {fps.toFixed ? fps.toFixed(0) : fps}</div>
      <div>Section: {currentSection}</div>
      <div>Local: {ds?.local?.toFixed?.(3)}</div>
      <div>Global: {pr?.toFixed?.(3)}</div>
      <div>AnchorY: {Math.round(ds?.anchorY ?? 0)} px</div>
      <div>Index: {ds?.index} → Next: {ds?.nextSectionId || '-'}</div>
      <div>Yaw/Pitch/Roll: {yawRef.current.toFixed(2)} / {pitchRef.current.toFixed(2)} / {rollRef.current.toFixed(2)}</div>
      <div>Base Scale: {scaleRef.current.toFixed(3)}</div>
      <div style={{color: '#ff6b6b'}}>--- SCALE DEBUG ---</div>
      <div>Viewport: {vw}×{vh}px ({band})</div>
      <div style={{color: '#9B59B6'}}>Height FOV×: {heightFovMultiplier.toFixed(3)}</div>
      <div style={{color: '#E67E22'}}>About xOffset: {aboutXOffsetRaw.toFixed(2)} → {aboutXOffsetInterpolated.toFixed(3)}</div>
      <div style={{color: '#27AE60'}}>Bubble Size×: {bubbleMultipliers.size.toFixed(3)} | Pos×: {bubbleMultipliers.position.toFixed(3)}</div>
      <div style={{color: '#27AE60'}}>Primary X+: {bubbleMultipliers.primaryXOffset.toFixed(2)} | Alt1 X+: {bubbleMultipliers.alt1XOffset.toFixed(2)} | Alt2 X+: {bubbleMultipliers.alt2XOffset.toFixed(2)}</div>
      <div style={{color: '#27AE60'}}>Primary Y+: {bubbleMultipliers.primaryYOffset.toFixed(2)} | Alt1 Y+: {bubbleMultipliers.alt1YOffset.toFixed(2)} | Alt2 Y+: {bubbleMultipliers.alt2YOffset.toFixed(2)}</div>
      <div>aboutMix: {aboutMix.toFixed(3)} (target: {aboutScaleTarget})</div>
      <div>wavesMix: {wavesMix.toFixed(3)} (target: {wavesScaleTarget})</div>
      <div>servicesMix: {servicesMix.toFixed(3)} (target: {servicesScaleTarget})</div>
      <div>Scale Multiplier: {finalScaleMultiplier.toFixed(3)}</div>
      <div style={{color: '#4ecdc4'}}>Final Scale: {finalScale.toFixed(3)}</div>
      <div style={{color: '#00d1b2'}}>--- DETECT DEBUG ---</div>
      <div>existing: {detect.existing.join(', ') || '-'}</div>
      <div>tops: {detect.tops.map(v => Math.round(v)).join(', ') || '-'}</div>
      <div>vp: {Math.round(detect.vpStart)} → {Math.round(detect.vpEnd)}</div>
      <div>nStart/nEnd: {Math.round(detect.nStart)} / {Math.round(detect.nEnd)}</div>
      <div>overlapPx: {Math.round(detect.overlapPx)} | nLenPx: {Math.round(detect.nLenPx)}</div>
      <div>nVis: {detect.nVis.toFixed(3)} | servicesExists: {detect.servicesExists ? 'yes' : 'no'}</div>
    </div>
  )
})

DebugUIComponent.displayName = 'DebugUI'

export { DebugUIComponent as DebugUI }
