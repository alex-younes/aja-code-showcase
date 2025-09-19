import React from 'react'

export interface RobotProps {
  targetYRef: React.MutableRefObject<number>
  xOffsetRef: React.MutableRefObject<number>
  yawRef: React.MutableRefObject<number>
  pitchRef: React.MutableRefObject<number>
  rollRef: React.MutableRefObject<number>
  scaleRef: React.MutableRefObject<number>
  baseXRef: React.MutableRefObject<number>
  yBaseRef: React.MutableRefObject<number>
}

export interface CameraRigProps {
  camXRef: React.MutableRefObject<number>
  camYRef: React.MutableRefObject<number>
  camZRef: React.MutableRefObject<number>
  fovRef: React.MutableRefObject<number>
  targetXRef: React.MutableRefObject<number>
  targetYRef: React.MutableRefObject<number>
  targetZRef: React.MutableRefObject<number>
  smoothingRef: React.MutableRefObject<number>
}

export interface SectionState {
  camera: {
    camX: number
    camY: number
    camZ: number
    fov: number
    targetX: number
    targetY: number
    targetZ: number
    smoothing: number
  }
  robot: {
    yaw: number
    pitch: number
    roll: number
    scale: number
    baseX: number
    yBase: number
  }
}

export interface DebugState {
  scrollTop: number
  viewportCenter: number
  index: number
  local: number
  progress: number
  yMapped: number
  sectionId: string
  // Optional extended diagnostics
  nextSectionId?: string
  tInterp?: number
  parallaxOrig?: number
  parallax?: number
  earlyBlend?: number
  midpointClamp?: number
  currentBaseX?: number
  nextBaseX?: number
  anchorY?: number
}

export interface ScrollControls {
  yMax: number
  yMin: number
}
