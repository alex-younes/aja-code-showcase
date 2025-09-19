import * as THREE from 'three'
import { createWavesPhongMaterial } from './material'
import type { WavesMaterial } from './material'

export type WavesMeshOptions = {
  widthSegments?: number
  heightSegments?: number
  spacing?: number
  color?: number
  shininess?: number
  speed?: number
  waveHeight?: number
  waveNoise?: number
  baseOffset?: number
  useShader?: boolean
}

export function createWavesMesh(opts: WavesMeshOptions = {}) {
  const ww = opts.widthSegments ?? 100
  const hh = opts.heightSegments ?? 80
  const spacing = opts.spacing ?? 18
  const waveNoise = opts.waveNoise ?? 4
  const baseOffset = opts.baseOffset ?? -10

  const vertexCount = (ww + 1) * (hh + 1)
  const positions = new Float32Array(vertexCount * 3)
  const baseY = new Float32Array(vertexCount)

  const indexOf = (x: number, y: number) => (y * (ww + 1) + x) * 3

  for (let x = 0; x <= ww; x++) {
    for (let y = 0; y <= hh; y++) {
      const i = indexOf(x, y)
      positions[i] = spacing * (x - 0.5 * ww)
      positions[i + 1] = 0
      positions[i + 2] = spacing * (0.5 * hh - y)
      // Vanta baseline: random in [0, waveNoise] shifted by -10
      baseY[(y * (ww + 1) + x)] = baseOffset + Math.random() * waveNoise
    }
  }

  const indices: number[] = []
  for (let x = 1; x <= ww; x++) {
    for (let y = 1; y <= hh; y++) {
      const n = (y * (ww + 1) + x)
      const r = ((y - 1) * (ww + 1) + x)
      const h1 = (y * (ww + 1) + (x - 1))
      const p = ((y - 1) * (ww + 1) + (x - 1))
      if (Math.random() < 0.5) {
        indices.push(p, r, h1, r, h1, n)
      } else {
        indices.push(p, r, n, p, h1, n)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('baseY', new THREE.BufferAttribute(baseY, 1))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  let material: WavesMaterial
  if (opts.useShader === false) {
    material = new THREE.MeshPhongMaterial({
      color: opts.color ?? 0x0558a8,
      shininess: opts.shininess ?? 30,
      flatShading: true,
      side: THREE.DoubleSide
    }) as WavesMaterial
  } else {
    material = createWavesPhongMaterial({
      color: opts.color ?? 0x0558a8,
      shininess: opts.shininess ?? 30,
      speed: opts.speed ?? 1,
      waveHeight: opts.waveHeight ?? 15
    })
  }

  const mesh = new THREE.Mesh(geometry, material)
  return { mesh, geometry, material }
}


