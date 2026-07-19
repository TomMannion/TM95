/**
 * CRT Material Utilities
 *
 * Prepares the CRT monitor GLB for instanced rendering: one geometry clone
 * and one shared shader-augmented material per primitive (4 total), with the
 * per-instance vaporwave attributes attached to every geometry.
 */

import * as THREE from 'three'
import { applyInstancedVaporwaveShader } from '../shaders/vaporwaveShader'

// The GLB's front glass panel - it gets the phosphor glow. (Careful: the
// near-black 'mat17' looks like the screen by color, but it's actually an
// internal full-width plane whose edges poke through the case as a seam;
// 'mat16' is the front-most panel that reads as the display.)
const SCREEN_MATERIAL_NAME = 'mat16'

/**
 * Build instanced-rendering assets from the CRT monitor scene
 * @param {THREE.Group} scene - Original GLTF scene (from the useGLTF cache)
 * @param {Object} instanceAttributes - Shared InstancedBufferAttributes
 *   {glitch, opacity, screenColor, screenCell} written by the frame loop
 * @param {Object} timeUniform - Shared {value} time uniform
 * @param {number} screenGlowIntensity - Emissive intensity for screen faces
 * @param {Object} screenVideo - Screen clip-video uniforms
 *   { tex: {value}, hasVideo: {value}, bounds: {value: THREE.Vector4} };
 *   this function fills bounds from the screen face's bounding box
 * @returns {{parts: Array<{geometry, material}>, bounds: THREE.Box3}}
 *   One geometry/material pair per GLB primitive, plus the union bounding
 *   box of all primitives (for sizing the physics collider)
 */
export function prepareInstancedCRTAssets(
  scene,
  instanceAttributes,
  timeUniform,
  screenGlowIntensity,
  screenVideo
) {
  const parts = []
  const bounds = new THREE.Box3()

  scene.traverse((child) => {
    if (!child.isMesh || !child.material) return

    // Clone so the useGLTF cache stays pristine; the clones are ours to
    // mutate and dispose
    const geometry = child.geometry.clone()
    const material = child.material.clone()

    geometry.setAttribute('aGlitchIntensity', instanceAttributes.glitch)
    geometry.setAttribute('aOpacity', instanceAttributes.opacity)

    const isScreen = material.name === SCREEN_MATERIAL_NAME
    if (isScreen) {
      geometry.setAttribute('aScreenColor', instanceAttributes.screenColor)
      geometry.setAttribute('aScreenCell', instanceAttributes.screenCell)

      // Map the video to the display quad, not the primitive's full
      // bounding box. This primitive holds TWO things: the flat 4-vertex
      // screen quad (recessed at the primitive's maximum z) and a small
      // power knob that pokes out front-most at the lower-left - so both
      // the full bbox and any "front-most vertices" rule land on knob
      // geometry and stretch or collapse the picture. The quad is the
      // vertices at the maximum-z slice.
      const positions = geometry.attributes.position
      let maxZ = -Infinity
      for (let i = 0; i < positions.count; i++) {
        maxZ = Math.max(maxZ, positions.getZ(i))
      }
      const sliceEpsilon = 0.01
      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity
      for (let i = 0; i < positions.count; i++) {
        if (positions.getZ(i) >= maxZ - sliceEpsilon) {
          const x = positions.getX(i)
          const y = positions.getY(i)
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
      // (minX, minY, 1/sizeX, 1/sizeY)
      screenVideo.bounds.value.set(minX, minY, 1 / (maxX - minX), 1 / (maxY - minY))
    }

    applyInstancedVaporwaveShader(material, {
      timeUniform,
      screenGlow: isScreen ? screenGlowIntensity : 0,
      screenVideo: isScreen ? screenVideo : undefined
    })

    if (!geometry.boundingBox) geometry.computeBoundingBox()
    bounds.union(geometry.boundingBox)

    parts.push({ geometry, material })
  })

  return { parts, bounds }
}
