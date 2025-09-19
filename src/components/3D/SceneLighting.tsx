import { Environment, Lightformer } from '@react-three/drei'
import { memo } from 'react'

const SceneLightingComponent = memo(function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        castShadow
        position={[6, 8, 6]}
        intensity={1.35}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.001}
      />
      <directionalLight position={[-6, 4, -4]} intensity={0.8} />
      <hemisphereLight args={[0xffffff, 0xbbbbbb, 0.35]} />

      <Environment resolution={256} frames={1}>
        <group>
          <Lightformer intensity={1.2} position={[0, 5, -10]} scale={[10, 10, 1]} />
          <Lightformer
            form="ring"
            intensity={1.6}
            position={[0, 1, 2]}
            scale={[2.5, 2.5, 1]}
            color={"#ffffff"}
          />
          <Lightformer intensity={0.9} position={[8, 4, 0]} scale={[10, 10, 1]} rotation={[0, Math.PI / 2, 0]} />
        </group>
      </Environment>
    </>
  )
})

SceneLightingComponent.displayName = 'SceneLighting'

export { SceneLightingComponent as SceneLighting }
