import { Suspense, useMemo, useEffect, useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Preload } from '@react-three/drei'
import * as THREE from 'three'
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { TALL_HEIGHT_ROBOT_SETTINGS } from '../../constants/sections'
import { GYRO_DEFAULTS } from '../../constants'
import { SceneLighting } from './SceneLighting'

function AjaRobotMesh() {
  const robotUrl = useMemo(() => new URL('./aja3.glb', import.meta.url).href, [])
  const gltf = useGLTF(robotUrl)
  const clonedScene = useMemo(() => cloneSkeleton(gltf.scene), [gltf.scene])
  const groupRef = useRef<THREE.Group>(null)

  // Head tracking refs (mirrors Scene.tsx)
  const headRef = useRef<THREE.Object3D | null>(null)
  const baseHeadRot = useRef({ x: 0, y: 0, z: 0 })
  const pointer = useRef({ nx: 0, ny: 0 })
  // Minimal gyro state
  const gyroHasEventRef = useRef(false)
  const gyroTargetNxRef = useRef(0)
  const gyroBaselineRef = useRef<number | null>(null)
  const gyroBaselinePitchRef = useRef<number | null>(null)
  const gyroTargetNyRef = useRef(0)

  useEffect(() => {
    clonedScene.traverse((obj: THREE.Object3D) => {
      const maybeMesh = obj as unknown as { isMesh?: boolean; isSkinnedMesh?: boolean }
      if (maybeMesh?.isMesh || maybeMesh?.isSkinnedMesh) {
        const mesh = obj as THREE.Mesh
        mesh.frustumCulled = false
        mesh.castShadow = true
        mesh.receiveShadow = true
        
        // Enhanced material quality
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
        const applyMat = (m: THREE.Material | undefined) => {
          const std = m as unknown as THREE.MeshStandardMaterial
          const maps: (THREE.Texture | null | undefined)[] = [
            std?.map,
            std?.normalMap,
            std?.roughnessMap,
            std?.metalnessMap,
            (std as unknown as { aoMap?: THREE.Texture })?.aoMap
          ]
          // Enhanced texture quality
          for (const tex of maps) {
            if (tex) {
              tex.anisotropy = Math.max(tex.anisotropy || 0, 16)
            }
          }
          // Enhanced environment lighting
          if (std) {
            const stdWithEnv = std as unknown as { envMapIntensity?: number }
            stdWithEnv.envMapIntensity = Math.max(stdWithEnv.envMapIntensity || 1, 1.4)
          }
        }
        if (Array.isArray(mat)) {
          for (const m of mat) applyMat(m)
        } else {
          applyMat(mat as THREE.Material)
        }
      }
    })
  }, [clonedScene])

  // Find head on the CLONED scene (the one we actually render)
  useEffect(() => {
    // Try common head object names first
    headRef.current = null
    clonedScene.traverse(o => {
      const names = ['Head_2', 'Head', 'head', 'Helmet', 'helmet']
      if (names.includes(o.name)) headRef.current = o
    })
    // Fallback to highest mesh by Y
    if (!headRef.current) {
      let bestY = -Infinity
      clonedScene.traverse(o => {
        // @ts-expect-error isMesh
        if (o.isMesh) {
          if (o.position.y > bestY) { bestY = o.position.y; headRef.current = o }
        }
      })
    }
    if (headRef.current) {
      const h = headRef.current as THREE.Object3D
      baseHeadRot.current = {
        x: h.rotation.x,
        y: h.rotation.y,
        z: h.rotation.z
      }
    }
  }, [clonedScene])

  // Pointer move listener (desktop only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const navWithTouch = navigator as Navigator & { maxTouchPoints?: number }
      const isCoarse = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) || ((navWithTouch.maxTouchPoints ?? 0) > 0)
      if (isCoarse) return
    }
    let raf = 0
    const onMove = (e: MouseEvent) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        // Prefer #robot-stage if present (parity with Scene), else viewport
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

  // Minimal, smooth gyro control (mobile only)
  useEffect(() => {
    if (typeof window === 'undefined') return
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
      // Pitch (beta)
      const beta = typeof e.beta === 'number' ? e.beta : 0
      if (gyroBaselinePitchRef.current == null) gyroBaselinePitchRef.current = beta
      const pDelta = beta - gyroBaselinePitchRef.current
      let ny = THREE.MathUtils.clamp(pDelta / GYRO_DEFAULTS.pitchDivisor, -1, 1)
      if (Math.abs(ny) < pitchDeadzone) ny = 0
      ny = ny * (ny < 0 ? pitchUpGain : pitchDownGain)
      ny = THREE.MathUtils.clamp(ny, -pitchClamp, pitchClamp)
      gyroTargetNyRef.current = ny
      gyroHasEventRef.current = true
    }
    window.addEventListener('deviceorientation', onOrientation as EventListener, { passive: true })
    return () => {
      window.removeEventListener('deviceorientation', onOrientation as EventListener)
    }
  }, [])

  // Configurable bobbing animation
  useFrame((state) => {
    const g = groupRef.current
    if (!g) return
    
    if (TALL_HEIGHT_ROBOT_SETTINGS.bobbing.enabled) {
      const time = state.clock.elapsedTime
      const bob = Math.sin(time * TALL_HEIGHT_ROBOT_SETTINGS.bobbing.frequency) * TALL_HEIGHT_ROBOT_SETTINGS.bobbing.amplitude
      g.position.y = TALL_HEIGHT_ROBOT_SETTINGS.position.y + bob
    } else {
      g.position.y = TALL_HEIGHT_ROBOT_SETTINGS.position.y
    }

    // Head tracking (same behavior as Scene.tsx)
    if (headRef.current) {
      const head = headRef.current as THREE.Object3D
      if (gyroHasEventRef.current) {
        const blend = 0.25
        pointer.current.nx = THREE.MathUtils.lerp(pointer.current.nx, gyroTargetNxRef.current, blend)
        pointer.current.ny = THREE.MathUtils.lerp(pointer.current.ny, gyroTargetNyRef.current, blend)
      }
      const maxYaw = 0.35
      const maxPitch = 0.25
      const ty = baseHeadRot.current.y + THREE.MathUtils.clamp(pointer.current.nx, -1, 1) * maxYaw
      const tx = baseHeadRot.current.x + THREE.MathUtils.clamp(pointer.current.ny, -1, 1) * maxPitch
      const smoothing = 0.35
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, ty, smoothing)
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, tx, smoothing)
    }
  })

  return (
    <group
      ref={groupRef}
      position={[
        TALL_HEIGHT_ROBOT_SETTINGS.position.x, 
        TALL_HEIGHT_ROBOT_SETTINGS.position.y, 
        TALL_HEIGHT_ROBOT_SETTINGS.position.z
      ]}
      rotation={[
        TALL_HEIGHT_ROBOT_SETTINGS.rotation.pitch, 
        TALL_HEIGHT_ROBOT_SETTINGS.rotation.yaw, 
        TALL_HEIGHT_ROBOT_SETTINGS.rotation.roll
      ]}
      scale={TALL_HEIGHT_ROBOT_SETTINGS.scale}
    >
      <primitive object={clonedScene as unknown as THREE.Object3D} />
    </group>
  )
}

export default function TallHeightStaticRobot() {
  const [shouldShow, setShouldShow] = useState(false)

  useEffect(() => {
    const checkHeight = () => {
      setShouldShow(window.innerHeight >= 1410)
    }
    checkHeight()
    window.addEventListener('resize', checkHeight)
    return () => window.removeEventListener('resize', checkHeight)
  }, [])

  if (!shouldShow) return null

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20 }}>
      <Canvas
        style={{ pointerEvents: 'none' }}
        shadows
        dpr={1.1}
        camera={{ position: [-0.9, 0.0, 6.0], fov: 43, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl, scene, camera }) => {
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
        <Suspense fallback={null}>
          <SceneLighting />
          <AjaRobotMesh />
          {/* Preload all assets & textures and compile materials */}
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload(new URL('./aja3.glb', import.meta.url).href)
