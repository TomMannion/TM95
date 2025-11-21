/**
 * useDespawnAnimation Hook
 *
 * Manages the two-phase vaporwave despawn animation for CRT monitors
 * Phase 1: RGB glitch intensity ramps up (0-65%)
 * Phase 2: Opacity fades out while glitch stays at full (65-100%)
 */

import { useState, useEffect } from 'react'

/**
 * Hook for managing despawn animation
 * @param {boolean} isDespawning - Whether the object is despawning
 * @param {THREE.Group} clonedScene - The cloned 3D scene to animate
 * @returns {Object} { staticIntensity, opacity } - Current animation values
 */
export function useDespawnAnimation(isDespawning, clonedScene) {
  const [staticIntensity, setStaticIntensity] = useState(0)
  const [opacity, setOpacity] = useState(1)

  useEffect(() => {
    if (!isDespawning) return

    const duration = 1400 // 1400ms animation (longer for smooth vaporwave effect)
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      let currentGlitchIntensity = 0
      let currentOpacity = 1

      // Phase 1 (0-65%): RGB glitch ramps up with waves
      // Phase 2 (65-100%): Glitch at full, opacity fades out
      if (progress < 0.65) {
        // Glitch builds up over first 910ms
        currentGlitchIntensity = progress * 1.54 // 0 to 1
        currentOpacity = 1
      } else {
        // Glitch at full, fade out over last 490ms
        currentGlitchIntensity = 1
        currentOpacity = 1 - ((progress - 0.65) * 2.86)
      }

      setStaticIntensity(currentGlitchIntensity)
      setOpacity(currentOpacity)

      // Update shader uniforms
      clonedScene.traverse((child) => {
        if (child.isMesh && child.material?.userData?.uTime) {
          child.material.userData.uTime.value = performance.now() * 0.003
          child.material.userData.uGlitchIntensity.value = currentGlitchIntensity
          child.material.userData.uOpacity.value = currentOpacity
          child.material.opacity = currentOpacity
        }
      })

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    animate()
  }, [isDespawning, clonedScene])

  return { staticIntensity, opacity }
}
