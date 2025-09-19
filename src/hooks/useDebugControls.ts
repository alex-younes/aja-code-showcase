import { useEffect, useState, useMemo } from 'react'
import { useControls, button } from '../lib/leva'
import { useVirtualScroll } from '../store/virtualScroll'

interface UseDebugControlsParams {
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
  bobAmpRef?: React.MutableRefObject<number>
  bobFreqRef?: React.MutableRefObject<number>
  currentSection: string
}

export function useDebugControls({
  camXRef,
  camYRef,
  camZRef,
  fovRef,
  lookXRef,
  lookYRef,
  lookZRef,
  smoothingRef,
  yawRef,
  pitchRef,
  rollRef,
  scaleRef,
  baseXRef,
  yBaseRef,
  bobAmpRef,
  bobFreqRef,
  currentSection
}: UseDebugControlsParams) {
  const [fps, setFps] = useState(0)
  const setVSProgress = useVirtualScroll(s => s.setProgress)
  const vsEnabled = useVirtualScroll(s => s.enabled)
  
  // FPS monitoring
  useEffect(() => {
    let rafId = 0
    let last = performance.now()
    let frames = 0
    const loop = () => {
      frames += 1
      const now = performance.now()
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
      }
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  // Current section display
  useControls('Current State', {
    currentSection: { value: currentSection, disabled: true }
  }, [currentSection])
  
  // Scroll path controls
  const scrollControls = useControls('Scroll Path', {
    yMax: { value: 1.65, min: -10, max: 10, step: 0.01 },
    yMin: { value: -4.50, min: -10, max: 10, step: 0.01 },
    progress: { value: 0, min: 0, max: 1, step: 0.001 }
  })

  // Idle motion tuning
  const idleControls = useControls('Idle Motion', {
    amplitude: { value: bobAmpRef?.current ?? 0.06, min: 0, max: 0.5, step: 0.001 },
    frequency: { value: bobFreqRef?.current ?? 1.15, min: 0.1, max: 3.0, step: 0.01 }
  }, [])

  useEffect(() => {
    if (bobAmpRef) bobAmpRef.current = idleControls.amplitude as number
    if (bobFreqRef) bobFreqRef.current = idleControls.frequency as number
  }, [idleControls.amplitude, idleControls.frequency, bobAmpRef, bobFreqRef])

  useEffect(() => {
    if (!vsEnabled) return
    setVSProgress(scrollControls.progress as number)
  }, [vsEnabled, scrollControls.progress, setVSProgress])
  
  // Memoized copy controls for debugging
  const copyControls = useMemo(() => ({
    copyScrollProps: button(() => {
      const props = `yMax: ${scrollControls.yMax.toFixed(2)}, yMin: ${scrollControls.yMin.toFixed(2)}`
      navigator.clipboard.writeText(props)
    }),
    copyCameraLive: button(() => {
      const props = `camX: ${camXRef.current.toFixed(1)}, camY: ${camYRef.current.toFixed(1)}, camZ: ${camZRef.current.toFixed(1)}, fov: ${fovRef.current}, targetX: ${lookXRef.current.toFixed(1)}, targetY: ${lookYRef.current.toFixed(1)}, targetZ: ${lookZRef.current.toFixed(1)}, smoothing: ${smoothingRef.current.toFixed(2)}`
      navigator.clipboard.writeText(props)
    }),
    copyRobotLive: button(() => {
      const props = `yaw: ${yawRef.current.toFixed(2)}, pitch: ${pitchRef.current.toFixed(2)}, roll: ${rollRef.current.toFixed(2)}, scale: ${scaleRef.current.toFixed(2)}, baseX: ${baseXRef.current.toFixed(2)}, yBase: ${yBaseRef.current.toFixed(2)}`
      navigator.clipboard.writeText(props)
    })
  }), [scrollControls.yMax, scrollControls.yMin, camXRef, camYRef, camZRef, fovRef, lookXRef, lookYRef, lookZRef, smoothingRef, yawRef, pitchRef, rollRef, scaleRef, baseXRef, yBaseRef])

  // Copy controls for debugging
  useControls('Copy Controls', copyControls)

  return {
    fps,
    scrollControls
  }
}
