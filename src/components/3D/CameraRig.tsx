//DELETED

const CameraRigComponent = memo(function CameraRig({
  camXRef,
  camYRef,
  camZRef,
  fovRef,
  targetXRef,
  targetYRef,
  targetZRef,
  smoothingRef
}: CameraRigProps) {

  // Camera live values panel removed to declutter controls
  /*
  useControls('Camera Live Values', {
    [`camX_${camXRef.current.toFixed(3)}`]: { value: camXRef.current, disabled: true },
    [`camY_${camYRef.current.toFixed(3)}`]: { value: camYRef.current, disabled: true },
    [`camZ_${camZRef.current.toFixed(3)}`]: { value: camZRef.current, disabled: true },
    [`fov_${fovRef.current.toFixed(0)}`]: { value: fovRef.current, disabled: true },
    [`targetX_${targetXRef.current.toFixed(3)}`]: { value: targetXRef.current, disabled: true },
    [`targetY_${targetYRef.current.toFixed(3)}`]: { value: targetYRef.current, disabled: true },
    [`targetZ_${targetZRef.current.toFixed(3)}`]: { value: targetZRef.current, disabled: true },
    [`smoothing_${smoothingRef.current.toFixed(3)}`]: { value: smoothingRef.current, disabled: true }
  }, [camXRef.current, camYRef.current, camZRef.current, fovRef.current, targetXRef.current, targetYRef.current, targetZRef.current, smoothingRef.current])
  */

  // Camera debug controls (copy button)
  useControls('Camera Debug', {
    copyCameraProps: button(() => {
      const props = `camX: ${camXRef.current.toFixed(1)}, camY: ${camYRef.current.toFixed(1)}, camZ: ${camZRef.current.toFixed(1)}, fov: ${fovRef.current}, targetX: ${targetXRef.current.toFixed(1)}, targetY: ${targetYRef.current.toFixed(1)}, targetZ: ${targetZRef.current.toFixed(1)}, smoothing: ${smoothingRef.current.toFixed(2)}`
      navigator.clipboard.writeText(props)
    })
  })

  // Smooth the look target as well to keep orientation changes in sync with translation
  const lookRef = useRef<THREE.Vector3>(
    new THREE.Vector3(targetXRef.current, targetYRef.current, targetZRef.current)
  )

  useFrame(({ camera }) => {
    const s = THREE.MathUtils.clamp(smoothingRef.current, 0.01, 1)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camXRef.current, s)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camYRef.current, s)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZRef.current, s)
    
    // Only update FOV for PerspectiveCamera
    if (camera instanceof THREE.PerspectiveCamera) {
      // Apply height-responsive FOV adjustment to maintain consistent robot scale across devices
      const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 700
      const heightMultiplier = getHeightFovMultiplier(viewportHeight)
      const adjustedTargetFov = fovRef.current * heightMultiplier
      
      // Smoothly approach the height-adjusted target FOV
      const nextFov = THREE.MathUtils.lerp(camera.fov, adjustedTargetFov, s)
      if (Math.abs(nextFov - camera.fov) > 0.001) {
        camera.fov = nextFov
        camera.updateProjectionMatrix()
      }
    }
    // Smoothly approach look target using the same smoothing factor
    const look = lookRef.current
    look.x = THREE.MathUtils.lerp(look.x, targetXRef.current, s)
    look.y = THREE.MathUtils.lerp(look.y, targetYRef.current, s)
    look.z = THREE.MathUtils.lerp(look.z, targetZRef.current, s)
    camera.lookAt(look.x, look.y, look.z)
  })

  return null
})

CameraRigComponent.displayName = 'CameraRig'

export { CameraRigComponent as CameraRig }
