/**
 * CRT Material Utilities
 *
 * Utilities for preparing CRT monitor 3D scenes with vaporwave shader effects
 */

import { applyVaporwaveShader } from '../shaders/vaporwaveShader'

/**
 * Clone a CRT monitor scene and prepare materials with vaporwave shader
 * @param {THREE.Group} scene - Original GLTF scene
 * @returns {THREE.Group} Cloned scene with prepared materials
 */
export function cloneAndPrepareCRTScene(scene) {
  const clone = scene.clone()

  // Traverse and make materials transparent with shader injection
  clone.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone()
      child.material.transparent = true

      // Add custom uniforms for vaporwave RGB glitch effect
      const uniforms = {
        uTime: { value: 0 },
        uGlitchIntensity: { value: 0 },
        uOpacity: { value: 1 }
      }
      child.material.userData = uniforms

      // Apply vaporwave shader effect
      applyVaporwaveShader(child.material, uniforms)
    }
  })

  return clone
}
