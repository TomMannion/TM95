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
 *   {glitch, opacity, screenColor} written by the frame loop
 * @param {Object} timeUniform - Shared {value} time uniform
 * @param {number} screenGlowIntensity - Emissive intensity for screen faces
 * @returns {{parts: Array<{geometry, material}>, bounds: THREE.Box3}}
 *   One geometry/material pair per GLB primitive, plus the union bounding
 *   box of all primitives (for sizing the physics collider)
 */
export function prepareInstancedCRTAssets(scene, instanceAttributes, timeUniform, screenGlowIntensity) {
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
    }

    applyInstancedVaporwaveShader(material, {
      timeUniform,
      screenGlow: isScreen ? screenGlowIntensity : 0
    })

    if (!geometry.boundingBox) geometry.computeBoundingBox()
    bounds.union(geometry.boundingBox)

    parts.push({ geometry, material })
  })

  return { parts, bounds }
}
