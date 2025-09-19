import { useMemo, useRef, useEffect, useState } from 'react'
import { WAVES_SECTION_RESPONSIVE, getBreakpointBand, type BreakpointBand, SECTION_MIN_HEIGHT_PX } from '../../constants/responsive'
import { TEXT } from '../../constants'
import { GYRO_DEFAULTS } from '../../constants'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createWavesMesh } from '../../effects/waves/mesh'
import { useControls } from '../../lib/leva'
import { Leva } from 'leva'
import { createPortal } from 'react-dom'

export default function WavesSection() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [breakpoint, setBreakpoint] = useState<BreakpointBand>('lg')
  const [visible, setVisible] = useState(false)
  const [showPanel, setShowPanel] = useState(false)
  // Mouse tracking (normalized 0..1) and eased values like the sample
  const mouseXRef = useRef(0.5)
  const mouseYRef = useRef(0.5)
  const mouseEaseXRef = useRef(0.5)
  const mouseEaseYRef = useRef(0.5)
  const gyroBaselineYawRef = useRef<number | null>(null)
  const gyroBaselinePitchRef = useRef<number | null>(null)
  useEffect(() => {
    const update = () => setBreakpoint(getBreakpointBand(window.innerWidth))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Observe #waves visibility to pause the canvas when hidden
  useEffect(() => {
    const el = document.getElementById('waves')
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      const v = entries.some(e => e.isIntersecting)
      setVisible(v)
    }, { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Track mouse/touch within section bounds (keep last position when leaving)
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const onMouse = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width)
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height)
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        mouseXRef.current = nx
        mouseYRef.current = ny
      }
    }
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      const t = e.touches[0]
      const rect = container.getBoundingClientRect()
      const nx = (t.clientX - rect.left) / Math.max(1, rect.width)
      const ny = (t.clientY - rect.top) / Math.max(1, rect.height)
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        mouseXRef.current = nx
        mouseYRef.current = ny
      }
    }
    window.addEventListener('mousemove', onMouse, { passive: true })
    container.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMouse)
      container.removeEventListener('touchmove', onTouch)
    }
  }, [])

  // Device orientation (gyro) → drive mouse refs on mobile, same mapping as Scene
  useEffect(() => {
    if (typeof window === 'undefined') return
    const navWithTouch = navigator as Navigator & { maxTouchPoints?: number }
    const isCoarse = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) || ((navWithTouch.maxTouchPoints ?? 0) > 0)
    if (!isCoarse) return
    if (!('DeviceOrientationEvent' in window)) return

    const deadzone = GYRO_DEFAULTS.deadzone
    const sensitivity = GYRO_DEFAULTS.sensitivity
    const maxRight = GYRO_DEFAULTS.maxRight
    const maxLeft = GYRO_DEFAULTS.maxLeft
    const direction = GYRO_DEFAULTS.direction
    const pitchDeadzone = GYRO_DEFAULTS.pitchDeadzone
    const pitchUpGain = GYRO_DEFAULTS.pitchUpGain
    const pitchDownGain = GYRO_DEFAULTS.pitchDownGain
    const pitchClamp = GYRO_DEFAULTS.pitchClamp
    const yawDiv = GYRO_DEFAULTS.yawDivisor
    const pitchDiv = GYRO_DEFAULTS.pitchDivisor

    // Tuned sensitivity for Waves section (snappy but still blended)
    const effDeadzone = Math.max(0, deadzone * 0.4)
    const effYawDiv = Math.max(4, yawDiv * 0.55)
    const effPitchDiv = Math.max(3, pitchDiv * 0.4)
    const yawGain = sensitivity * 2
    const pitchExtraGain = 2.2

    const onOrientation = (e: DeviceOrientationEvent) => {
      const gamma = typeof e.gamma === 'number' ? e.gamma : 0
      const beta = typeof e.beta === 'number' ? e.beta : 0
      if (gyroBaselineYawRef.current == null) gyroBaselineYawRef.current = gamma
      if (gyroBaselinePitchRef.current == null) gyroBaselinePitchRef.current = beta
      const dGamma = gamma - (gyroBaselineYawRef.current ?? 0)
      const dBeta = beta - (gyroBaselinePitchRef.current ?? 0)

      let nx = THREE.MathUtils.clamp(dGamma / effYawDiv, -1, 1)
      nx *= direction
      if (Math.abs(nx) < effDeadzone) nx = 0
      nx *= yawGain
      // Keep left/right symmetric for this section
      nx = THREE.MathUtils.clamp(nx, -maxLeft, maxRight)

      let ny = THREE.MathUtils.clamp(dBeta / effPitchDiv, -1, 1)
      if (Math.abs(ny) < pitchDeadzone * 0.35) ny = 0
      ny = ny * pitchExtraGain
      ny = ny * (ny < 0 ? pitchUpGain : pitchDownGain)
      ny = THREE.MathUtils.clamp(ny, -pitchClamp, pitchClamp)

      // Map [-1,1] to [0,1] and clamp
      const px = THREE.MathUtils.clamp(0.5 + nx * 0.5, 0, 1)
      const py = THREE.MathUtils.clamp(0.5 + ny * 0.5, 0, 1)
      // Drive target; easing loop blends toward it for smoother motion
      mouseXRef.current = px
      mouseYRef.current = py
    }
    window.addEventListener('deviceorientation', onOrientation as EventListener, { passive: true })
    return () => {
      window.removeEventListener('deviceorientation', onOrientation as EventListener)
    }
  }, [])

  const titleScale = WAVES_SECTION_RESPONSIVE.titleFontScale[breakpoint]
  const forceLineBreak = breakpoint === 'xxs' || breakpoint === 'xs' || breakpoint === 'sx' || breakpoint === 'sm' || breakpoint === 'md'
  const mtRem = WAVES_SECTION_RESPONSIVE.marginTopRem[breakpoint]

  const wavesControls = useControls('Waves Section', {
    enabled: { value: true, label: 'Enable Waves' },
    color: { value: '#ffffff' },
    shininess: { value: 300, min: 0, max: 300, step: 1 },
    speed: { value: 1.4, min: 0, max: 3, step: 0.01 },
    waveHeight: { value: 10.6, min: 0, max: 80, step: 0.1 },
    noiseAmp: { value: 0.5, min: 0, max: 12, step: 0.1 },
    tilt: { value: 0.86, min: 0.2, max: 1.2, step: 0.005, label: 'Tilt' },
    // Mesh placement (kept editable)
    meshX: { value: -155, min: -500, max: 500, step: 1 },
    meshY: { value: 81, min: -500, max: 500, step: 1 },
    meshZ: { value: -138, min: -500, max: 500, step: 1 },
    meshScale: { value: 1.40, min: 0.1, max: 5, step: 0.01 },
    // Lighting
    ambientIntensity: { value: 0.0, min: 0, max: 3, step: 0.01 },
    directionalIntensity: { value: 3.57, min: 0, max: 5, step: 0.01 },
    // Geometry/layout (match sample)
    widthSeg: { value: 66, min: 10, max: 200, step: 1 },
    heightSeg: { value: 57, min: 10, max: 200, step: 1 },
    spacing: { value: 21, min: 5, max: 50, step: 1 },
    // Wave function params
    dirX: { value: 0.022, min: 0, max: 0.1, step: 0.001 },
    dirZ: { value: 0.028, min: 0, max: 0.1, step: 0.001 },
    phaseZ: { value: 0.43, min: 0, max: 2, step: 0.01 },
    // Camera/mouse behavior
    camYawDeg: { value: 0, min: -180, max: 180, step: 1 },
    camY: { value: 162, min: -500, max: 1000, step: 1 },
    camZ: { value: 249, min: -1000, max: 2000, step: 1 },
    mouseEaseSpeed: { value: 0.04, min: 0.001, max: 0.2, step: 0.001 },
    cameraRange: { value: 1.2, min: 0, max: 5, step: 0.01 }
  }) as unknown as {
    enabled: boolean
    color: string
    shininess: number
    speed: number
    waveHeight: number
    noiseAmp: number
    tilt: number
    meshX: number
    meshY: number
    meshZ: number
    meshScale: number
    ambientIntensity: number
    directionalIntensity: number
    widthSeg: number
    heightSeg: number
    spacing: number
    dirX: number
    dirZ: number
    phaseZ: number
    camYawDeg: number
    camY: number
    camZ: number
    mouseEaseSpeed: number
    cameraRange: number
  }

  useMemo(() => ({}), [])
  const minHeightPx = SECTION_MIN_HEIGHT_PX.waves[breakpoint]
  return (
    <section id="waves" className="relative overflow-hidden bg-white" style={{ marginTop: `${mtRem}rem`, minHeight: `${minHeightPx}px` }}>
      <div ref={containerRef} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {wavesControls.enabled && (
        <Canvas
          style={{ pointerEvents: 'none' }}
          frameloop={visible ? 'always' : 'never'}
          dpr={[1, 1.5]}
          gl={{ antialias: false, powerPreference: 'high-performance', alpha: true }}
          camera={{ position: [0, wavesControls.camY, wavesControls.camZ], fov: 35, near: 0.1, far: 10000 }}
          shadows={false}
          onCreated={({ gl, scene, camera }) => {
            gl.compile(scene, camera)
          }}
        >
          <ambientLight intensity={wavesControls.ambientIntensity} />
          <directionalLight position={[-300, 600, 300]} intensity={wavesControls.directionalIntensity} />
          <WavesSectionMesh
            controls={wavesControls}
            paused={!visible}
            mouseRefs={{ mouseXRef, mouseYRef, mouseEaseXRef, mouseEaseYRef }}
          />
        </Canvas>
        )}
      </div>
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <div className="text-center text-black">
          <p
            className="font-bold"
            style={{ fontSize: `${4.5 * titleScale}rem`, lineHeight: 1.1, whiteSpace: forceLineBreak ? 'normal' : 'nowrap' }}
          >
            {forceLineBreak ? (
              <>
                <span>{TEXT.waves.headlineLine1}</span>
                <br />
                <span>{TEXT.waves.headlineLine2}</span>
              </>
            ) : (
              TEXT.waves.headline
            )}
          </p>
        </div>
      </div>
      {import.meta.env.DEV && createPortal(
        <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 1000, pointerEvents: 'auto' }}>
          <button onClick={() => setShowPanel(v => !v)} style={{ padding: '8px 12px', borderRadius: 999, border: '1px solid #000', background: '#fff', cursor: 'pointer' }}>
            {showPanel ? 'Hide Waves' : 'Waves'}
          </button>
          <Leva hidden={!showPanel} hideCopyButton />
        </div>,
        document.body
      )}
    </section>
  )
}



function WavesSectionMesh({ controls, paused, mouseRefs }: { controls: { color: string; shininess: number; speed: number; waveHeight: number; noiseAmp: number; tilt: number; meshX: number; meshY: number; meshZ: number; meshScale: number; widthSeg: number; heightSeg: number; spacing: number; dirX: number; dirZ: number; phaseZ: number; camYawDeg: number; camY: number; camZ: number; mouseEaseSpeed: number; cameraRange: number }, paused: boolean; mouseRefs: { mouseXRef: React.MutableRefObject<number>; mouseYRef: React.MutableRefObject<number>; mouseEaseXRef: React.MutableRefObject<number>; mouseEaseYRef: React.MutableRefObject<number> } }) {
  const initialColor = useMemo(() => new THREE.Color(controls.color).getHex(), [controls.color])
  const wave = useMemo(() => createWavesMesh({
    widthSegments: controls.widthSeg,
    heightSegments: controls.heightSeg,
    spacing: controls.spacing,
    waveHeight: controls.waveHeight,
    speed: controls.speed,
    baseOffset: -10,
    waveNoise: controls.noiseAmp,
    color: initialColor,
    shininess: controls.shininess,
    useShader: false
  }), [
    controls.widthSeg,
    controls.heightSeg,
    controls.spacing,
    controls.waveHeight,
    controls.speed,
    controls.noiseAmp,
    initialColor,
    controls.shininess
  ])

  useEffect(() => {
    const m = wave.mesh
    m.rotation.x = -Math.PI * controls.tilt
    m.position.set(controls.meshX, controls.meshY, controls.meshZ)
    m.scale.setScalar(controls.meshScale)
    m.frustumCulled = false
    return () => {
      wave.geometry.dispose()
      if (typeof (wave.material as unknown as { dispose?: () => void }).dispose === 'function') {
        ;(wave.material as unknown as { dispose: () => void }).dispose()
      }
    }
  }, [wave, controls.meshX, controls.meshY, controls.meshZ, controls.meshScale, controls.tilt])

  // Update uniforms on change
  useEffect(() => {
    const uniforms = wave.material.userData.wavesUniforms
    if (uniforms) {
      uniforms.uSpeed.value = controls.speed
      uniforms.uWaveHeight.value = controls.waveHeight
      uniforms.uNoiseAmp.value = controls.noiseAmp
    }
  }, [wave, controls.speed, controls.waveHeight, controls.noiseAmp])

  // Material properties
  useEffect(() => {
    wave.material.shininess = controls.shininess
    wave.material.color.set(controls.color)
  }, [wave, controls.shininess, controls.color])

  useFrame((state) => {
    if (paused) return

    // Ease mouse like the reference
    const mx = mouseRefs.mouseXRef.current
    const my = mouseRefs.mouseYRef.current
    const ease = controls.mouseEaseSpeed
    if (Math.abs(mouseRefs.mouseEaseXRef.current - mx) + Math.abs(mouseRefs.mouseEaseYRef.current - my) > 0.001) {
      mouseRefs.mouseEaseXRef.current += (mx - mouseRefs.mouseEaseXRef.current) * ease
      mouseRefs.mouseEaseYRef.current += (my - mouseRefs.mouseEaseYRef.current) * ease
    }

    // CPU wave deformation
    const geometry = wave.geometry
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute
    const base = geometry.getAttribute('baseY') as THREE.BufferAttribute
    if (pos && base) {
      const arr = pos.array as Float32Array
      const baseArr = base.array as Float32Array
      const frames = state.clock.elapsedTime * 60
      const dirX = controls.dirX
      const dirZ = controls.dirZ
      const phaseZ = controls.phaseZ
      const speed = controls.speed
      const waveHeight = controls.waveHeight
      for (let i = 0; i < base.count; i++) {
        const idx = i * 3
        const x = arr[idx]
        const z = arr[idx + 2]
        const s = Math.sqrt(Math.max(0.0001, speed)) * Math.cos(-x - phaseZ * z)
        const timeTerm = speed * frames * 0.02
        const o = Math.sin(timeTerm - speed * x * dirX + speed * z * dirZ + s)
        const n = (o + 1) * (o + 1) * 0.25
        arr[idx + 1] = baseArr[i] + n * waveHeight
      }
      pos.needsUpdate = true
      geometry.computeVertexNormals()
    }

    // Camera follow like sample
    const yaw = THREE.MathUtils.degToRad(controls.camYawDeg)
    const baseX = Math.sin(yaw) * controls.camZ
    const baseY = controls.camY
    const baseZ = Math.cos(yaw) * controls.camZ
    const maxOffsetX = 100 * controls.cameraRange
    const maxOffsetY = 100 * controls.cameraRange
    const maxOffsetZ = 50 * controls.cameraRange
    const targetX = baseX + maxOffsetX * (mouseRefs.mouseEaseXRef.current - 0.5)
    const targetY = baseY + -maxOffsetY * (mouseRefs.mouseEaseYRef.current - 0.5)
    const targetZ = baseZ + -maxOffsetZ * (mouseRefs.mouseEaseXRef.current - 0.5)
    const cam = state.camera
    const smooth = 0.045
    cam.position.x += (targetX - cam.position.x) * smooth
    cam.position.y += (targetY - cam.position.y) * smooth
    cam.position.z += (targetZ - cam.position.z) * smooth
    cam.lookAt(0, 0, 0)
  })

  return <primitive object={wave.mesh as unknown as THREE.Object3D} />
}

