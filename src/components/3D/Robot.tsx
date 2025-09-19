import { useFrame } from '@react-three/fiber'
import { debugPerf } from '../../utils/debug'
import { ContactShadows, useGLTF } from '@react-three/drei'
import { useControls, button } from '../../lib/leva'
import { useEffect, useMemo, useRef, memo } from 'react'
import * as THREE from 'three'
import type { RobotProps } from '../../types'

const RobotComponent = memo(function Robot({ 
  targetYRef, 
  xOffsetRef, 
  yawRef,
  pitchRef,
  rollRef,
  scaleRef,
  baseXRef,
  yBaseRef
}: RobotProps) {
  const robotAssetUrl = useMemo(() => new URL('./aja1.glb', import.meta.url).href, [])
  const gltf = useGLTF(robotAssetUrl)
  const groupRef = useRef<THREE.Group>(null)
  const correctionRef = useRef<THREE.Group>(null)
  const shadowRef = useRef<THREE.Object3D>(null)
  const headRef = useRef<THREE.Object3D | null>(null)
  const baseHeadRotationRef = useRef<{ x: number; y: number; z: number } | null>(null)
  const pointerRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 })

  // Robot debug controls (stable, non-glitching)
  useControls('Robot Debug', {
    copyRobotProps: button(() => {
      const props = `yaw: ${yawRef.current.toFixed(2)}, pitch: ${pitchRef.current.toFixed(2)}, roll: ${rollRef.current.toFixed(2)}, scale: ${scaleRef.current.toFixed(2)}, baseX: ${baseXRef.current.toFixed(2)}, yBase: ${yBaseRef.current.toFixed(2)}`
      navigator.clipboard.writeText(props)
    })
  })

  useEffect(() => {
    gltf.scene.traverse(obj => {
      obj.castShadow = true
      obj.receiveShadow = true
    })

    // Establish a neutral, straight-facing base orientation (face camera)
    if (correctionRef.current) {
      correctionRef.current.rotation.set(0, 0, 0)
    }

    // Try to find a head node by common names; fallback to the highest mesh
    const tryNames = ['Head_2', 'Head', 'head', 'Helmet', 'helmet', 'Head_geo', 'head_geo']
    for (const name of tryNames) {
      const found = gltf.scene.getObjectByName(name)
      if (found) {
        headRef.current = found
        break
      }
    }
    if (!headRef.current) {
      const tempBox = new THREE.Box3()
      const tempVec = new THREE.Vector3()
      let bestY = -Infinity
      gltf.scene.traverse((obj) => {
        // @ts-expect-error - isMesh/geometry exist on Mesh-like
        if (obj.isMesh || obj.isSkinnedMesh) {
          tempBox.setFromObject(obj)
          tempBox.getCenter(tempVec)
          if (tempVec.y > bestY) {
            bestY = tempVec.y
            headRef.current = obj
          }
        }
      })
    }
    // As a final attempt, search skeleton bones for an exact 'Head' match
    if (!headRef.current) {
      const desired = new Set(['Head_2', 'Head'])
      gltf.scene.traverse((obj: THREE.Object3D) => {
        const skinned = obj as unknown as { isSkinnedMesh?: boolean; skeleton?: { bones: THREE.Bone[] } }
        if (skinned.isSkinnedMesh && skinned.skeleton && Array.isArray(skinned.skeleton.bones)) {
          const bones: THREE.Bone[] = skinned.skeleton.bones
          for (const bone of bones) {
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
        z: headRef.current.rotation.z,
      }
    }
  }, [gltf.scene])

  // Mouse movement tracking for head look
  useEffect(() => {
    let raf = 0
    const onMove = (e: MouseEvent) => {
      if (raf) cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const stage = document.getElementById('robot-stage') as HTMLElement | null
        const w = stage?.clientWidth || window.innerWidth
        const h = stage?.clientHeight || window.innerHeight
        const rect = stage?.getBoundingClientRect()
        const xRel = rect ? e.clientX - rect.left : e.clientX
        const yRel = rect ? e.clientY - rect.top : e.clientY
        const nx = (xRel / Math.max(1, w)) * 2 - 1
        const ny = (yRel / Math.max(1, h)) * 2 - 1
        pointerRef.current.nx = nx
        pointerRef.current.ny = ny
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true } as EventListenerOptions)
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  useFrame((state) => {
    const delta = state.clock.getDelta()
    if (delta > 0.033) {
      debugPerf('Slow frame', (delta * 1000).toFixed(1), 'ms')
    }

    const time = state.clock.elapsedTime // use elapsedTime from clock after getDelta call
    const group = groupRef.current
    if (!group) return

    const bobbingOffset = Math.sin(time * 1.15) * 0.06
    // Remove lateral sway so the robot floats straight
    const swayX = 0

    const prevY = group.position.y
    const targetY = targetYRef.current + yBaseRef.current + bobbingOffset
    const nextY = THREE.MathUtils.lerp(prevY, targetY, 0.12)
    group.position.y = nextY
    group.position.x = THREE.MathUtils.lerp(
      group.position.x,
      baseXRef.current + swayX + (xOffsetRef.current || 0),
      0.08
    )

    const deltaY = nextY - prevY
    const tiltFromScroll = THREE.MathUtils.clamp(-deltaY * 2.0, -0.22, 0.22)
    // Remove banking so the robot doesn't lean left/right
    const bankZ = 0

    const targetRotX = tiltFromScroll + pitchRef.current
    const targetRotY = yawRef.current
    const targetRotZ = bankZ + rollRef.current

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, 0.12)
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, 0.12)
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, 0.1)
    // Scale lerp
    const sca = THREE.MathUtils.lerp(group.scale.x, scaleRef.current, 0.16)
    group.scale.setScalar(sca)

    // Keep contact shadow under the robot
    if (shadowRef.current) {
      shadowRef.current.position.x = group.position.x
      shadowRef.current.position.y = group.position.y - 0.9
      shadowRef.current.position.z = group.position.z
    }

    // Head tracking: rotate only the head toward the pointer within gentle limits
    const head = headRef.current
    const baseRot = baseHeadRotationRef.current
    if (head && baseRot) {
      const { nx, ny } = pointerRef.current
      const maxYaw = 0.35 // ~20°
      const maxPitch = 0.25 // ~14°
      const targetHeadY = baseRot.y + THREE.MathUtils.clamp(nx, -1, 1) * maxYaw
      const targetHeadX = baseRot.x + THREE.MathUtils.clamp(ny, -1, 1) * maxPitch
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, targetHeadY, 0.15)
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, targetHeadX, 0.15)
    }
  })

  return (
    <>
      <group ref={groupRef} position={[0, 0, 0]} scale={1}>
        <group ref={correctionRef}>
          <primitive object={gltf.scene as unknown as THREE.Object3D} />
        </group>
      </group>
      <group ref={shadowRef}>
        <ContactShadows
          frames={1}
          opacity={0.4}
          width={4}
          height={4}
          blur={2.5}
          far={2.5}
          resolution={256}
          color="#000000"
        />
      </group>
    </>
  )
})

RobotComponent.displayName = 'Robot'

export { RobotComponent as Robot }

// Preload the GLB file
useGLTF.preload(new URL('./aja1.glb', import.meta.url).href)
