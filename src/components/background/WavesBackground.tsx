import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createWavesMesh } from '../../effects/waves/mesh'
import type { WavesMaterial, WavesUniforms } from '../../effects/waves/material'
import { useControls, button } from '../../lib/leva'
import { Leva } from 'leva'
import { createPortal } from 'react-dom'
import { useWavesStore } from '../../store/waves'

/**
 * Fixed full-viewport waves background using a single Three.js renderer.
 * - GPU-driven vertex deformation (shader) for minimal CPU cost
 * - Transparent canvas sits behind all content (set content z-index > 0)
 * - Pointer events are disabled so it never intercepts UI
 */
export default function WavesBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const ambientRef = useRef<THREE.AmbientLight | null>(null)
  const dirRef = useRef<THREE.DirectionalLight | null>(null)
  const meshRef = useRef<THREE.Mesh | null>(null)
  const geomRef = useRef<THREE.BufferGeometry | null>(null)
  const matRef = useRef<WavesMaterial | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const targetRef = useRef<THREE.Vector3 | null>(null)
  const [showPanel, setShowPanel] = useState(false)
  const pausedRef = useRef(false)
  const homeActiveRef = useRef(false)
  const rafIdRef = useRef<number>(0)
  const startLoopRef = useRef<(() => void) | null>(null)
  const stopLoopRef = useRef<(() => void) | null>(null)
  const evaluateLoopRef = useRef<(() => void) | null>(null)
  const adaptiveDprRef = useRef(false)
  const currentDprRef = useRef(1)
  const avgFrameMsRef = useRef(16.67)
  const framesSinceAdjustRef = useRef(0)
  const homeActive = useWavesStore(s => s.homeActive)

  // Dev-only controls (stubbed in prod)
  const controls = useControls('Waves Background', {
    color: { value: '#313131' },
    shininess: { value: 300, min: 0, max: 300, step: 1 },
    waveHeight: { value: 11.0, min: 0, max: 80, step: 0.1 },
    speed: { value: 0.25, min: 0, max: 3, step: 0.01 },
    baseOffset: { value: -10.0, min: -60, max: 20, step: 0.5 },
    noiseAmp: { value: 3.0, min: 0, max: 12, step: 0.1 },
    tilt: { value: 0.82, min: 0.2, max: 1.2, step: 0.005 },
    ambientIntensity: { value: 0.90, min: 0, max: 3, step: 0.01 },
    directionalIntensity: { value: 1.60, min: 0, max: 5, step: 0.01 },
    adaptiveDpr: { value: true },
    dpr: { value: 1.50, min: 0.5, max: 2, step: 0.05 },
    paused: { value: false },
    // Camera & target (zoom/position)
    camX: { value: 150, min: -500, max: 500, step: 1 },
    camY: { value: 85, min: -500, max: 500, step: 1 },
    camZ: { value: 220, min: -1000, max: 2000, step: 1 },
    fov: { value: 32, min: 10, max: 120, step: 1 },
    lookX: { value: 0, min: -500, max: 500, step: 1 },
    lookY: { value: -60, min: -500, max: 500, step: 1 },
    lookZ: { value: 0, min: -500, max: 500, step: 1 },
    // Mesh transform
    meshX: { value: 86, min: -1000, max: 1000, step: 1 },
    meshY: { value: 0, min: -1000, max: 1000, step: 1 },
    meshZ: { value: 0, min: -1000, max: 1000, step: 1 },
    meshScale: { value: 3.79, min: 0.1, max: 5, step: 0.01 },
    // Rebuild parameters (require mesh rebuild)
    widthSegments: { value: 60, min: 10, max: 240, step: 1 },
    heightSegments: { value: 50, min: 10, max: 240, step: 1 },
    spacing: { value: 32, min: 6, max: 60, step: 1 },
    rebuild: button(() => {
      rebuildGrid()
    })
  })

  function rebuildGrid() {
    const scene = sceneRef.current
    if (!scene) return
    const old = meshRef.current
    const oldGeom = geomRef.current
    const oldMat = matRef.current
    if (old) scene.remove(old)
    if (oldGeom) oldGeom.dispose()
    if (oldMat) oldMat.dispose()

    const { mesh, geometry, material } = createWavesMesh({
      widthSegments: controls.widthSegments as number,
      heightSegments: controls.heightSegments as number,
      spacing: controls.spacing as number,
      waveHeight: controls.waveHeight as number,
      speed: controls.speed as number,
      baseOffset: controls.baseOffset as number,
      waveNoise: controls.noiseAmp as number,
      color: new THREE.Color(controls.color as string).getHex(),
      shininess: controls.shininess as number,
      useShader: true
    })
    mesh.rotation.x = -Math.PI * (controls.tilt as number)
    scene.add(mesh)
    meshRef.current = mesh
    geomRef.current = geometry
    matRef.current = material
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' })
    rendererRef.current = renderer
    const initialDpr = Math.min(window.devicePixelRatio || 1, 1.75)
    renderer.setPixelRatio(initialDpr)
    currentDprRef.current = initialDpr
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    sceneRef.current = scene
    // Camera: slightly tilted down so waves feel like a horizon background
    const camera = new THREE.PerspectiveCamera(
      32,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      10000
    )
    camera.position.set(0, 85, 220)
    cameraRef.current = camera
    const target = new THREE.Vector3(0, 0, 0)
    targetRef.current = target

    // Soft lights – cheap phong highlights
    const amb = new THREE.AmbientLight(0xffffff, 0.9)
    ambientRef.current = amb
    scene.add(amb)
    const dir = new THREE.DirectionalLight(0xffffff, 1.6)
    dirRef.current = dir
    dir.position.set(-1, 2, 1).multiplyScalar(250)
    scene.add(dir)

    // Build waves mesh (GPU shader path)
    const { mesh, geometry, material } = createWavesMesh({
      widthSegments: 60,
      heightSegments: 50,
      spacing: 22,
      waveHeight: 14,
      speed: 0.55,
      baseOffset: -10,
      waveNoise: 3.0,
      color: 0xffffff,
      shininess: 100,
      useShader: true
    })
    // Tilt the grid so it looks like a distant surface
    mesh.rotation.x = -Math.PI * 0.82
    scene.add(mesh)
    meshRef.current = mesh
    geomRef.current = geometry
    matRef.current = material

    let lastNow = performance.now()

    const uniforms = (material as WavesMaterial).userData?.wavesUniforms as WavesUniforms | undefined

    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

    const animate = () => {
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now

      // Pause when Home waves are active
      const paused = pausedRef.current || homeActiveRef.current
      if (!paused && uniforms?.uTime) uniforms.uTime.value += dt * 60

      // Adaptive DPR: tune every ~45 frames based on smoothed frame time
      const frameMs = dt * 1000
      avgFrameMsRef.current = avgFrameMsRef.current * 0.9 + frameMs * 0.1
      framesSinceAdjustRef.current += 1
      if (adaptiveDprRef.current && framesSinceAdjustRef.current >= 45) {
        const maxDpr = Math.min(window.devicePixelRatio || 1, 1.75)
        const minDpr = isMobile ? 0.9 : 1.0
        let newDpr = currentDprRef.current
        if (avgFrameMsRef.current > 19 && currentDprRef.current > minDpr) {
          newDpr = Math.max(minDpr, currentDprRef.current - 0.1)
        } else if (avgFrameMsRef.current < 15 && currentDprRef.current < maxDpr) {
          newDpr = Math.min(maxDpr, currentDprRef.current + 0.05)
        }
        if (newDpr !== currentDprRef.current) {
          currentDprRef.current = newDpr
          renderer.setPixelRatio(newDpr)
        }
        framesSinceAdjustRef.current = 0
      }

      camera.lookAt(targetRef.current ?? target)
      renderer.render(scene, camera)
      rafIdRef.current = requestAnimationFrame(animate)
    }

    const onResize = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', onResize)
    onResize()
    // Precompile shaders/materials to avoid first-frame jank
    renderer.compile(scene, camera)

    // Loop controls
    const start = () => {
      if (rafIdRef.current) return
      lastNow = performance.now()
      rafIdRef.current = requestAnimationFrame(animate)
    }
    const stop = () => {
      if (!rafIdRef.current) return
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = 0
    }
    const evaluate = () => {
      const shouldRun = !document.hidden && !(pausedRef.current || homeActiveRef.current)
      if (shouldRun) start()
      else stop()
    }
    startLoopRef.current = start
    stopLoopRef.current = stop
    evaluateLoopRef.current = evaluate
    evaluate()

    const onVis = () => {
      if (document.hidden) stop()
      else evaluate()
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = 0
      }
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', onResize)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement)
    }
  }, [])

  // Sync paused flag to ref without retriggering the animation effect
  useEffect(() => {
    pausedRef.current = Boolean(controls.paused)
    evaluateLoopRef.current?.()
  }, [controls.paused])

  // Keep homeActive in a ref for use inside the animation loop and evaluate loop state
  useEffect(() => {
    homeActiveRef.current = homeActive
    evaluateLoopRef.current?.()
  }, [homeActive])

  // React to control changes (dev only)
  useEffect(() => {
    const mat = matRef.current
    const u = mat?.userData?.wavesUniforms
    if (u) {
      if (typeof controls.speed === 'number') u.uSpeed.value = controls.speed
      if (typeof controls.waveHeight === 'number') u.uWaveHeight.value = controls.waveHeight
      if (typeof controls.baseOffset === 'number') u.uBaseOffset.value = controls.baseOffset
      if (typeof controls.noiseAmp === 'number') u.uNoiseAmp.value = controls.noiseAmp
    }
  }, [controls.speed, controls.waveHeight, controls.baseOffset, controls.noiseAmp])

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    if (typeof controls.tilt === 'number') mesh.rotation.x = -Math.PI * controls.tilt
    if (typeof controls.meshX === 'number') mesh.position.x = controls.meshX
    if (typeof controls.meshY === 'number') mesh.position.y = controls.meshY
    if (typeof controls.meshZ === 'number') mesh.position.z = controls.meshZ
    if (typeof controls.meshScale === 'number') mesh.scale.setScalar(controls.meshScale)
  }, [controls.tilt, controls.meshX, controls.meshY, controls.meshZ, controls.meshScale])

  useEffect(() => {
    const mat = matRef.current
    if (mat) {
      if (typeof controls.shininess === 'number') (mat as THREE.MeshPhongMaterial).shininess = controls.shininess
      if (typeof controls.color === 'string') mat.color = new THREE.Color(controls.color)
      mat.needsUpdate = true
    }
  }, [controls.shininess, controls.color])

  useEffect(() => {
    if (ambientRef.current && typeof controls.ambientIntensity === 'number') ambientRef.current.intensity = controls.ambientIntensity
    if (dirRef.current && typeof controls.directionalIntensity === 'number') dirRef.current.intensity = controls.directionalIntensity
  }, [controls.ambientIntensity, controls.directionalIntensity])

  useEffect(() => {
    const gl = rendererRef.current
    if (!gl) return
    if (!controls.adaptiveDpr && typeof controls.dpr === 'number') {
      currentDprRef.current = controls.dpr
      gl.setPixelRatio(controls.dpr)
    }
  }, [controls.dpr, controls.adaptiveDpr])

  // Reflect adaptive DPR toggle immediately
  useEffect(() => {
    adaptiveDprRef.current = Boolean(controls.adaptiveDpr)
    const gl = rendererRef.current
    if (!gl) return
    if (controls.adaptiveDpr) {
      gl.setPixelRatio(currentDprRef.current)
    }
  }, [controls.adaptiveDpr])

  // Apply camera & look-at updates
  useEffect(() => {
    const cam = cameraRef.current
    if (!cam) return
    if (typeof controls.camX === 'number') cam.position.x = controls.camX
    if (typeof controls.camY === 'number') cam.position.y = controls.camY
    if (typeof controls.camZ === 'number') cam.position.z = controls.camZ
    if (typeof controls.fov === 'number') { cam.fov = controls.fov; cam.updateProjectionMatrix() }
    const tgt = targetRef.current
    if (tgt) {
      if (typeof controls.lookX === 'number') tgt.x = controls.lookX
      if (typeof controls.lookY === 'number') tgt.y = controls.lookY
      if (typeof controls.lookZ === 'number') tgt.z = controls.lookZ
    }
  }, [controls.camX, controls.camY, controls.camZ, controls.fov, controls.lookX, controls.lookY, controls.lookZ])

  return (
    <>
      <div
        ref={containerRef}
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}
        aria-hidden
      />
      {import.meta.env.DEV && createPortal(
        <>
          <button
            onClick={() => setShowPanel(v => !v)}
            style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 1000, padding: '8px 12px', borderRadius: 999, border: '1px solid #000', background: '#fff', cursor: 'pointer', pointerEvents: 'auto' }}
          >
            {showPanel ? 'Hide Waves Controls' : 'Waves Controls'}
          </button>
          <Leva hidden={!showPanel} hideCopyButton />
        </>,
        document.body
      )}
    </>
  )
}


