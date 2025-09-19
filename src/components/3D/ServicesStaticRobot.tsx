import { Suspense, useMemo, useEffect, useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useGLTF, ContactShadows, Environment, Lightformer, Html } from '@react-three/drei'
import * as THREE from 'three'
import { getBreakpointBand, type BreakpointBand, SECOND_ROBOT_RESPONSIVE, SECOND_ROBOT_ANIMATION } from '../../constants/responsive'
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { SceneLighting } from './SceneLighting'

function AjaRobotMesh({ band }: { band: BreakpointBand }) {
  const robotUrl = useMemo(() => new URL('./aja2.glb', import.meta.url).href, [])
  const gltf = useGLTF(robotUrl)
  // Proper deep clone for skinned meshes (bones + skinning) so whole body transforms
  const clonedScene = useMemo(() => cloneSkeleton(gltf.scene), [gltf.scene])

  // Skinned meshes can get culled incorrectly near the frustum edge; disable culling
  // Also locate the head node for mouse-look and record its base rotation
  const headRef = useRef<THREE.Object3D | null>(null)
  const baseHeadRotationRef = useRef<{ x: number; y: number; z: number } | null>(null)
  // Arm refs for click animation
  const leftArmRef = useRef<THREE.Object3D | null>(null)
  const rightArmRef = useRef<THREE.Object3D | null>(null)
  const leftArmBaseRot = useRef({ x: 0, y: 0, z: 0 })
  const rightArmBaseRot = useRef({ x: 0, y: 0, z: 0 })
  // Click animation state
  const armAnimationTime = useRef(0)
  const isArmAnimating = useRef(false)
  const armAnimationDuration = 0.30
  useEffect(() => {
    clonedScene.traverse((obj: THREE.Object3D) => {
      const maybeMesh = obj as unknown as { isMesh?: boolean; isSkinnedMesh?: boolean }
      if (maybeMesh?.isMesh || maybeMesh?.isSkinnedMesh) {
        const mesh = obj as THREE.Mesh
        mesh.frustumCulled = false
        mesh.castShadow = true
        mesh.receiveShadow = true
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
                      for (const tex of maps) {
              if (tex) {
                tex.anisotropy = Math.max(tex.anisotropy || 0, 12)
              }
            }
                      if (std) {
            // Make IBL a bit stronger for a brighter, crisper look
            const stdWithEnv = std as unknown as { envMapIntensity?: number }
            stdWithEnv.envMapIntensity = Math.max(stdWithEnv.envMapIntensity || 1, 1.25)
          }
        }
        if (Array.isArray(mat)) {
          for (const m of mat) applyMat(m)
        } else {
          applyMat(mat as THREE.Material)
        }
      }
    })

    // Try by common head node names
    const tryNames = ['Head_2', 'Head', 'head', 'Helmet', 'helmet', 'Head_geo', 'head_geo']
    headRef.current = null
    for (const name of tryNames) {
      const found = clonedScene.getObjectByName(name)
      if (found) {
        headRef.current = found
        break
      }
    }
    // Fallback: highest mesh by Y center
    if (!headRef.current) {
      const tempBox = new THREE.Box3()
      const tempVec = new THREE.Vector3()
      let bestY = -Infinity
      clonedScene.traverse((obj) => {
        const maybe = obj as unknown as { isMesh?: boolean; isSkinnedMesh?: boolean }
        if (maybe.isMesh || maybe.isSkinnedMesh) {
          tempBox.setFromObject(obj)
          tempBox.getCenter(tempVec)
          if (tempVec.y > bestY) {
            bestY = tempVec.y
            headRef.current = obj
          }
        }
      })
    }
    // Final attempt: search skeleton bones named 'Head'/'Head_2'
    if (!headRef.current) {
      const desired = new Set(['Head_2', 'Head'])
      clonedScene.traverse((obj: THREE.Object3D) => {
        const skinned = obj as unknown as { isSkinnedMesh?: boolean; skeleton?: { bones: THREE.Bone[] } }
        if (skinned.isSkinnedMesh && skinned.skeleton && Array.isArray(skinned.skeleton.bones)) {
          for (const bone of skinned.skeleton.bones) {
            if (desired.has(bone.name)) {
              headRef.current = bone
              return
            }
          }
        }
      })
    }
    if (headRef.current) {
      baseHeadRotationRef.current = {
        x: headRef.current.rotation.x,
        y: headRef.current.rotation.y,
        z: headRef.current.rotation.z
      }
    }

    // Locate arm bones by common names first
    clonedScene.traverse((obj: THREE.Object3D) => {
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
    // Fallback: search skeleton bones for left/right arm markers
    if (!leftArmRef.current || !rightArmRef.current) {
      clonedScene.traverse((obj: THREE.Object3D) => {
        const skinned = obj as unknown as { isSkinnedMesh?: boolean; skeleton?: { bones: THREE.Bone[] } }
        if (skinned.isSkinnedMesh && skinned.skeleton && Array.isArray(skinned.skeleton.bones)) {
          for (const bone of skinned.skeleton.bones) {
            const name = bone.name.toLowerCase()
            if (!leftArmRef.current && name.includes('arm') && (name.includes('l') || name.includes('left'))) {
              leftArmRef.current = bone
              leftArmBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
            }
            if (!rightArmRef.current && name.includes('arm') && (name.includes('r') || name.includes('right'))) {
              rightArmRef.current = bone
              rightArmBaseRot.current = { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z }
            }
          }
        }
      })
    }
  }, [clonedScene])

  // Track mouse pointer normalized coordinates for head look (throttled for performance)
  const pointerRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 })
  const lastPointerUpdateRef = useRef(0)
  const clockTimeRef = useRef(0)

  // "Naruto" arm pose during slide-in (small devices)
  const isNarutoRunningRef = useRef(false)
  const narutoStartTimeRef = useRef(0)
  const isReturningToIdleRef = useRef(false)
  const returnStartTimeRef = useRef(0)
  const narutoTransitionDuration = 0.55
  const narutoLerpSpeed = 0.14
  const returnLerpSpeed = 0.10
  const narutoArmAngleX = 0.55
  const narutoArmAngleZ = 0.20
  useEffect(() => {
    // Disable mouse tracking on mobile devices for better performance
    if (band === 'xxs' || band === 'xs') return
    
    let raf = 0
    const onMove = (e: MouseEvent) => {
      const now = performance.now()
      // Throttle to ~30fps for mouse tracking instead of every mousemove
      if (now - lastPointerUpdateRef.current < 33) return
      
      if (raf) cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1
        const ny = (e.clientY / window.innerHeight) * 2 - 1
        pointerRef.current.nx = nx
        pointerRef.current.ny = ny
        lastPointerUpdateRef.current = now
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true } as EventListenerOptions)
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [band])

  const scale = SECOND_ROBOT_RESPONSIVE.scale[band]
  const x = SECOND_ROBOT_RESPONSIVE.xOffset[band]
  const y = SECOND_ROBOT_RESPONSIVE.yOffset[band]
  const yaw = SECOND_ROBOT_RESPONSIVE.yawOffset[band]
  const pitch = SECOND_ROBOT_RESPONSIVE.pitchOffset[band]
  const roll = SECOND_ROBOT_RESPONSIVE.rollOffset[band]

  const groupRef = useRef<THREE.Group>(null)
  // Visibility refs
  const servicesElRef = useRef<HTMLElement | null>(null)
  const visibilityRatioRef = useRef(0)
  const lastVisibilityCheckRef = useRef(0)
  const xStartRef = useRef<number>(x + SECOND_ROBOT_ANIMATION.startXOffset[band]) // start/end off-screen to the right
  const currentXRef = useRef<number>(xStartRef.current)
  const targetShownRef = useRef(false)
  const isTweeningRef = useRef(false)
  const tweenStartTimeRef = useRef(0)
  const tweenFromRef = useRef(0)
  const tweenToRef = useRef(0)
  const tweenDurationRef = useRef(SECOND_ROBOT_ANIMATION.durationSec[band])

  useEffect(() => {
    servicesElRef.current = document.getElementById('services') as HTMLElement | null
    // Update derived animation parameters if band changes
    xStartRef.current = x + SECOND_ROBOT_ANIMATION.startXOffset[band]
    // Initialize with entrance duration (will be updated when animation starts)
    tweenDurationRef.current = SECOND_ROBOT_ANIMATION.durationSec[band]
  }, [band, x])

      // Hover/bobbing animation; time-based tween triggered by visibility threshold
  useFrame((state) => {
    const g = groupRef.current
    if (!g) return
    const time = state.clock.elapsedTime
    clockTimeRef.current = time
    // Reduce bobbing amplitude for xxs (very small screens)
    const bobAmplitude = band === 'xxs' ? 0.015 : 0.08
    const bob = Math.sin(time * 1.15) * bobAmplitude

    // Throttle expensive getBoundingClientRect calls for performance
    let visibilityRatio = visibilityRatioRef.current
    const now = performance.now()
    // Only check visibility every ~50ms instead of every frame
    if (servicesElRef.current && now - lastVisibilityCheckRef.current > 50) {
      const rect = servicesElRef.current.getBoundingClientRect()
      const vpH = window.innerHeight
      const bottom = rect.bottom
      const overlapStart = Math.max(0, rect.top)
      const overlapEnd = Math.min(vpH, bottom)
      const visiblePx = Math.max(0, overlapEnd - overlapStart)
      visibilityRatio = Math.min(1, Math.max(0, visiblePx / Math.max(1, rect.height)))
      visibilityRatioRef.current = visibilityRatio
      lastVisibilityCheckRef.current = now
    }
    
    // Determine desired visibility with hysteresis
    const threshold = SECOND_ROBOT_ANIMATION.latchVisibility[band]
    const hysteresis = 0.04
    const enterThreshold = threshold
    const exitThreshold = Math.max(0, threshold - hysteresis)
    let shouldShow = targetShownRef.current
    if (!shouldShow && visibilityRatio >= enterThreshold) shouldShow = true
    else if (shouldShow && visibilityRatio <= exitThreshold) shouldShow = false

    // If desired visibility changed, start a tween from current to target using appropriate duration
    if (shouldShow !== targetShownRef.current) {
      targetShownRef.current = shouldShow
      isTweeningRef.current = true
      tweenStartTimeRef.current = time
      tweenFromRef.current = Number.isFinite(currentXRef.current) ? currentXRef.current : (g.position.x ?? xStartRef.current)
      tweenToRef.current = shouldShow ? x : xStartRef.current
      // Use entrance or exit duration based on animation direction
      const duration = shouldShow ? SECOND_ROBOT_ANIMATION.durationSec[band] : SECOND_ROBOT_ANIMATION.exitDurationSec[band]
      tweenDurationRef.current = Math.max(0.05, duration)

      // Trigger naruto pose when starting entrance slide
      if (shouldShow) {
        isNarutoRunningRef.current = true
        isReturningToIdleRef.current = false
        narutoStartTimeRef.current = time
      } else {
        // If exiting, begin returning to idle immediately
        isNarutoRunningRef.current = false
        isReturningToIdleRef.current = true
        returnStartTimeRef.current = time
      }
    }

    // Compute x based on tween if active, otherwise snap to target
    const easeOutCubic = (v: number) => 1 - Math.pow(1 - v, 3)
    let xNow = currentXRef.current
    if (isTweeningRef.current) {
      const elapsed = Math.max(0, time - tweenStartTimeRef.current)
      const t = Math.min(1, tweenDurationRef.current > 0 ? elapsed / tweenDurationRef.current : 1)
      const eased = easeOutCubic(t)
      xNow = THREE.MathUtils.lerp(tweenFromRef.current, tweenToRef.current, eased)
      if (t >= 1) {
        isTweeningRef.current = false
        xNow = tweenToRef.current
        // When entrance finishes, start return-to-idle arms
        if (targetShownRef.current) {
          isNarutoRunningRef.current = false
          isReturningToIdleRef.current = true
          returnStartTimeRef.current = time
        }
      }
    } else {
      xNow = targetShownRef.current ? x : xStartRef.current
    }
    currentXRef.current = xNow

    // Maintain configured transforms while adding bobbing on Y and fly-in/out on X
    g.position.x = xNow
    g.position.y = y + bob
    g.position.z = 0
    g.rotation.set(pitch, yaw, roll)
    g.scale.setScalar(scale)

    // Head tracking: rotate only the head toward the pointer within gentle limits
    // Skip head tracking on mobile for better performance
    const head = headRef.current
    const baseRot = baseHeadRotationRef.current
    if (head && baseRot && band !== 'xxs' && band !== 'xs') {
      const { nx, ny } = pointerRef.current
      const maxYaw = 0.35 // ~20°
      const maxPitch = 0.25 // ~14°
      const targetHeadY = baseRot.y + THREE.MathUtils.clamp(nx, -1, 1) * maxYaw
      const targetHeadX = baseRot.x + THREE.MathUtils.clamp(ny, -1, 1) * maxPitch
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, targetHeadY, 0.15)
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, targetHeadX, 0.15)
    }

    // Click arm flap animation (priority over others)
    if (isArmAnimating.current) {
      const elapsed = time - armAnimationTime.current
      if (elapsed < 0 || elapsed > 5.0) {
        isArmAnimating.current = false
        if (leftArmRef.current) leftArmRef.current.rotation.z = leftArmBaseRot.current.z
        if (rightArmRef.current) rightArmRef.current.rotation.z = rightArmBaseRot.current.z
      } else if (elapsed >= armAnimationDuration) {
        isArmAnimating.current = false
        if (leftArmRef.current) leftArmRef.current.rotation.z = leftArmBaseRot.current.z
        if (rightArmRef.current) rightArmRef.current.rotation.z = rightArmBaseRot.current.z
      } else {
        const progress = elapsed / armAnimationDuration
        let flapAmount = 0
        if (progress < 0.5) {
          flapAmount = (progress / 0.5) * 0.3
        } else {
          flapAmount = (1 - (progress - 0.5) / 0.5) * 0.3
        }
        if (leftArmRef.current) {
          const newRotZ = leftArmBaseRot.current.z - flapAmount
          leftArmRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
        }
        if (rightArmRef.current) {
          const newRotZ = rightArmBaseRot.current.z + flapAmount
          rightArmRef.current.rotation.z = THREE.MathUtils.clamp(newRotZ, -Math.PI, Math.PI)
        }
      }
    } else if (isNarutoRunningRef.current) {
      // Arms back/in while sliding in
      const elapsed = time - narutoStartTimeRef.current
      const t = Math.min(1, narutoTransitionDuration > 0 ? elapsed / narutoTransitionDuration : 1)
      // simple ease-in-out cubic
      const eased = t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
      if (leftArmRef.current) {
        const targetX = leftArmBaseRot.current.x + (narutoArmAngleX * eased)
        const targetZ = leftArmBaseRot.current.z + (narutoArmAngleZ * eased)
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetX, narutoLerpSpeed)
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, targetZ, narutoLerpSpeed)
      }
      if (rightArmRef.current) {
        const targetX = rightArmBaseRot.current.x + (narutoArmAngleX * eased)
        const targetZ = rightArmBaseRot.current.z - (narutoArmAngleZ * eased)
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetX, narutoLerpSpeed)
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetZ, narutoLerpSpeed)
      }
    } else if (isReturningToIdleRef.current) {
      // Smoothly return arms to base rotations with ease-out for cleaner finish
      const elapsed = time - returnStartTimeRef.current
      const t = Math.min(1, narutoTransitionDuration > 0 ? elapsed / narutoTransitionDuration : 1)
      const easeOut = 1 - Math.pow(1 - t, 3)
      if (leftArmRef.current) {
        const targetX = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, leftArmBaseRot.current.x, returnLerpSpeed)
        const targetZ = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, leftArmBaseRot.current.z, returnLerpSpeed)
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetX, easeOut)
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, targetZ, easeOut)
      }
      if (rightArmRef.current) {
        const targetX = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rightArmBaseRot.current.x, returnLerpSpeed)
        const targetZ = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rightArmBaseRot.current.z, returnLerpSpeed)
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetX, easeOut)
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetZ, easeOut)
      }
      // consider complete
      const tol = 0.01
      const leftDone = !leftArmRef.current || (Math.abs(leftArmRef.current.rotation.x - leftArmBaseRot.current.x) < tol && Math.abs(leftArmRef.current.rotation.z - leftArmBaseRot.current.z) < tol)
      const rightDone = !rightArmRef.current || (Math.abs(rightArmRef.current.rotation.x - rightArmBaseRot.current.x) < tol && Math.abs(rightArmRef.current.rotation.z - rightArmBaseRot.current.z) < tol)
      if (leftDone && rightDone || t >= 1) {
        isReturningToIdleRef.current = false
      }
    }
  })

  const triggerArmFlap = () => {
    const t = clockTimeRef.current
    if (t > 0 && !isNaN(t)) {
      armAnimationTime.current = t
      isArmAnimating.current = true
    }
  }

  return (
    <>
      <group
        ref={groupRef}
        position={[xStartRef.current, y, 0]}
        rotation={[pitch, yaw, roll]}
        scale={scale}
        frustumCulled={false}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); triggerArmFlap() }}
      >
        <primitive object={clonedScene as unknown as THREE.Object3D} onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); triggerArmFlap() }} />
        {/* Clickable area overlay near the robot */}
        <Html position={[0, 0, 0]} center sprite zIndexRange={[60, 100]}>
          <div
            onClick={(e) => { e.stopPropagation(); triggerArmFlap() }}
            style={{ width: '160px', height: '160px', pointerEvents: 'auto', background: 'transparent', outline: 'none' }}
            aria-label="Services robot click area"
          />
        </Html>
      </group>
      <ContactShadows
        frames={1}
        opacity={0.18}
        width={4}
        height={4}
        blur={2.2}
        far={2.4}
        resolution={512}
        color="#000000"
        position={[0, -1, 0]}
      />
    </>
  )
}

export default function ServicesStaticRobot() {
  const [band, setBand] = useState<BreakpointBand>('lg')
  useEffect(() => {
    const update = () => setBand(getBreakpointBand(window.innerWidth))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const isSmall = band === 'xxs' || band === 'xs' || band === 'sx'
  if (!isSmall) return null

  // Performance settings based on device capability
  const isMobile = band === 'xxs' || band === 'xs'
  const dpr: [number, number] = isMobile ? [1, 1.5] : [1, 2.5]
  const shadowMapSize = isMobile ? 512 : 1024

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
      <Canvas
        shadows={!isMobile} // Disable shadows on mobile for performance
        dpr={dpr}
        camera={{ position: [-0.9, 0.0, 6.0], fov: 43, near: 0.1, far: 100 }}
        gl={{ 
          antialias: true, 
          powerPreference: 'high-performance',
          alpha: true,
          stencil: false,
          depth: true
        }}
        onCreated={({ gl, scene, camera }) => {
          const renderer = gl as THREE.WebGLRenderer & { __targetDpr?: number }
          renderer.toneMapping = THREE.NeutralToneMapping
          renderer.toneMappingExposure = 1.18
          renderer.outputColorSpace = THREE.SRGBColorSpace
          renderer.__targetDpr = gl.getPixelRatio()
          renderer.shadowMap.enabled = !isMobile
          renderer.shadowMap.type = isMobile ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap
          // Adaptive antialiasing based on device capability
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2.5))
          if (renderer.capabilities.isWebGL2) {
            // MSAA is handled by Canvas antialias prop
          }
          setTimeout(() => {
            const compileMethod = (gl as unknown as { compile?: (scene: THREE.Scene, camera: THREE.Camera) => void }).compile
            if (compileMethod) compileMethod(scene, camera)
            // Keep environment from <SceneLighting /> for richer lighting
          }, 0)
        }}
        style={{ background: 'transparent' }}
      >
        {/* Adaptive lighting setup based on device capability */}
        <directionalLight 
          castShadow={!isMobile} 
          position={[4, 6, 3]} 
          intensity={isMobile ? 0.8 : 1.2} 
          shadow-mapSize={[shadowMapSize, shadowMapSize]} 
          shadow-bias={-0.0015} 
        />
        {!isMobile && <directionalLight position={[-4, 3, -2]} intensity={0.8} />}
        <hemisphereLight args={[0xffffff, 0xbbbbbb, isMobile ? 0.3 : 0.5]} />
        <Suspense fallback={null}>
          <SceneLighting />
          {/* local environment boosts brightness around the robot */}
          {/* Simplified environment for mobile performance */}
          <Environment resolution={isMobile ? 128 : 256} frames={1} background={false}>
            <group>
              <Lightformer intensity={isMobile ? 1.0 : 1.6} position={[0, 3, 4]} scale={[4, 4, 1]} />
              {!isMobile && <Lightformer intensity={1.0} position={[6, 2, 0]} scale={[8, 8, 1]} rotation={[0, Math.PI / 2, 0]} />}
              <Lightformer form="ring" intensity={isMobile ? 1.0 : 2.0} position={[0, 1, 2]} scale={[2.8, 2.8, 1]} color={"#ffffff"} />
            </group>
          </Environment>
          <AjaRobotMesh band={band} />
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload(new URL('./aja2.glb', import.meta.url).href)


