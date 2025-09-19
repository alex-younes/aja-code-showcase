import { useEffect, useState } from 'react'
import { useControls } from '../lib/leva'

interface ManualControlsRefs {
  targetCamXRef: React.MutableRefObject<number>
  targetCamYRef: React.MutableRefObject<number>
  targetCamZRef: React.MutableRefObject<number>
  targetFovRef: React.MutableRefObject<number>
  targetTargetXRef: React.MutableRefObject<number>
  targetTargetYRef: React.MutableRefObject<number>
  targetTargetZRef: React.MutableRefObject<number>
  targetSmoothingRef: React.MutableRefObject<number>
  targetYawRef: React.MutableRefObject<number>
  targetPitchRef: React.MutableRefObject<number>
  targetRollRef: React.MutableRefObject<number>
  targetScaleRef: React.MutableRefObject<number>
  targetBaseXRef: React.MutableRefObject<number>
  targetYBaseRef: React.MutableRefObject<number>
}

interface LiveRefs {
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
}

export function useManualControls(targetRefs: ManualControlsRefs, liveRefs: LiveRefs) {
  const [manualOverride, setManualOverride] = useState(false)

  // Manual override control
  const { override } = useControls('Override', {
    override: { value: false, label: 'Manual Override' }
  })
  
  useEffect(() => {
    setManualOverride(override)
  }, [override])

  // Manual camera controls
  const manualCamera = useControls('Camera (Manual)', {
    camX: { value: targetRefs.targetCamXRef.current, min: -20, max: 20, step: 0.01 },
    camY: { value: targetRefs.targetCamYRef.current, min: -20, max: 20, step: 0.01 },
    camZ: { value: targetRefs.targetCamZRef.current, min: 1, max: 20, step: 0.01 },
    fov: { value: targetRefs.targetFovRef.current, min: 10, max: 120, step: 0.1 },
    targetX: { value: targetRefs.targetTargetXRef.current, min: -20, max: 20, step: 0.01 },
    targetY: { value: targetRefs.targetTargetYRef.current, min: -20, max: 20, step: 0.01 },
    targetZ: { value: targetRefs.targetTargetZRef.current, min: -20, max: 20, step: 0.01 },
    smoothing: { value: targetRefs.targetSmoothingRef.current, min: 0.001, max: 1, step: 0.001 }
  }, [])

  // Manual robot controls
  const manualRobot = useControls('Robot (Manual)', {
    yaw: { value: targetRefs.targetYawRef.current, min: -Math.PI, max: Math.PI, step: 0.001 },
    pitch: { value: targetRefs.targetPitchRef.current, min: -Math.PI / 2, max: Math.PI / 2, step: 0.001 },
    roll: { value: targetRefs.targetRollRef.current, min: -Math.PI, max: Math.PI, step: 0.001 },
    scale: { value: targetRefs.targetScaleRef.current, min: -2.0, max: 2.0, step: 0.001 },
    baseX: { value: targetRefs.targetBaseXRef.current, min: -10, max: 10, step: 0.001 },
    yBase: { value: targetRefs.targetYBaseRef.current, min: -10, max: 10, step: 0.001 }
  }, [])

  // When manual override is on, push manual values into both state and targets
  useEffect(() => {
    if (!manualOverride) return
    
    liveRefs.camXRef.current = manualCamera.camX as number
    liveRefs.camYRef.current = manualCamera.camY as number
    liveRefs.camZRef.current = manualCamera.camZ as number
    liveRefs.fovRef.current = manualCamera.fov as number
    liveRefs.lookXRef.current = manualCamera.targetX as number
    liveRefs.lookYRef.current = manualCamera.targetY as number
    liveRefs.lookZRef.current = manualCamera.targetZ as number
    liveRefs.smoothingRef.current = manualCamera.smoothing as number
    
    liveRefs.yawRef.current = manualRobot.yaw as number
    liveRefs.pitchRef.current = manualRobot.pitch as number
    liveRefs.rollRef.current = manualRobot.roll as number
    liveRefs.scaleRef.current = manualRobot.scale as number
    liveRefs.baseXRef.current = manualRobot.baseX as number
    liveRefs.yBaseRef.current = manualRobot.yBase as number
  }, [manualOverride, manualCamera.camX, manualCamera.camY, manualCamera.camZ, manualCamera.fov, manualCamera.targetX, manualCamera.targetY, manualCamera.targetZ, manualCamera.smoothing, manualRobot.yaw, manualRobot.pitch, manualRobot.roll, manualRobot.scale, manualRobot.baseX, manualRobot.yBase, liveRefs])

  return {
    manualOverride,
    setManualOverride
  }
}
