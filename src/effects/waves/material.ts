import * as THREE from 'three'

export type WavesUniforms = {
  uTime: { value: number }
  uSpeed: { value: number }
  uWaveHeight: { value: number }
  uBaseOffset: { value: number }
  uNoiseAmp: { value: number }
}

export type WavesMaterial = THREE.MeshPhongMaterial & {
  userData: {
    wavesUniforms?: WavesUniforms
  }
}

export type WavesMaterialParams = {
  color?: number
  shininess?: number
  speed?: number
  waveHeight?: number
  baseOffset?: number
  noiseAmp?: number
}

export function createWavesPhongMaterial(params: WavesMaterialParams = {}): WavesMaterial {
  const material = new THREE.MeshPhongMaterial({
    color: params.color ?? 0x0558a8,
    shininess: params.shininess ?? 30,
    flatShading: true,
    side: THREE.DoubleSide
  }) as WavesMaterial

  const uniforms: WavesUniforms = {
    uTime: { value: 0 },
    uSpeed: { value: params.speed ?? 1 },
    uWaveHeight: { value: params.waveHeight ?? 15 },
    uBaseOffset: { value: params.baseOffset ?? -10 },
    uNoiseAmp: { value: params.noiseAmp ?? 4 }
  }

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.uniforms.uSpeed = uniforms.uSpeed
    shader.uniforms.uWaveHeight = uniforms.uWaveHeight
    shader.uniforms.uBaseOffset = uniforms.uBaseOffset
    shader.uniforms.uNoiseAmp = uniforms.uNoiseAmp

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTime;
uniform float uSpeed;
uniform float uWaveHeight;
uniform float uBaseOffset;
uniform float uNoiseAmp;
attribute float baseY;

// 2D hash to create stable per-vertex noise
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
float x = transformed.x;
float z = transformed.z;
float s = sqrt(max(0.0001, uSpeed)) * cos(-x - 0.7 * z);
float o = sin(uSpeed * uTime * 0.02 - uSpeed * x * 0.025 + uSpeed * z * 0.015 + s);
float n = pow(o + 1.0, 2.0) / 4.0;
float vnoise = hash12(vec2(x, z));
transformed.y = baseY + vnoise * uNoiseAmp + n * uWaveHeight;
`
      )
  }

  // Force recompilation to apply onBeforeCompile injection
  material.needsUpdate = true

  material.userData.wavesUniforms = uniforms
  return material
}


