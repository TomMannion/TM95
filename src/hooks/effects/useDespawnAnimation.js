/**
 * useDespawnAnimation Hook
 *
 * Manages the two-phase vaporwave despawn animation for CRT monitors
 * Phase 1: RGB glitch intensity ramps up (0-65%)
 * Phase 2: Opacity fades out while glitch stays at full (65-100%)
 */

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'

const DESPAWN_DURATION = 1.4 // seconds

/**
 * Hook for managing despawn animation
 * Drives the shader uniforms directly from the R3F frame loop — no React state,
 * and the subscription is cleaned up automatically on unmount.
 * @param {boolean} isDespawning - Whether the object is despawning
 * @param {THREE.Group} clonedScene - The cloned 3D scene to animate
 */
export function useDespawnAnimation(isDespawning, clonedScene) {
  const startTimeRef = useRef(null)

  // Cache the shader materials once instead of traversing the scene every frame
  const materials = useMemo(() => {
    const found = []
    if (clonedScene) {
      clonedScene.traverse((child) => {
        if (child.isMesh && child.material?.userData?.uTime) {
          found.push(child.material)
        }
      })
    }
    return found
  }, [clonedScene])

  useFrame(({ clock }) => {
    if (!isDespawning) return

    if (startTimeRef.current === null) {
      startTimeRef.current = clock.elapsedTime
    }
    const progress = Math.min((clock.elapsedTime - startTimeRef.current) / DESPAWN_DURATION, 1)

    // Phase 1 (0-65%): RGB glitch ramps up with waves
    // Phase 2 (65-100%): Glitch at full, opacity fades out
    let glitchIntensity
    let opacity
    if (progress < 0.65) {
      glitchIntensity = progress * 1.54 // 0 to 1
      opacity = 1
    } else {
      glitchIntensity = 1
      opacity = 1 - ((progress - 0.65) * 2.86)
    }

    for (const material of materials) {
      material.userData.uTime.value = clock.elapsedTime * 3
      material.userData.uGlitchIntensity.value = glitchIntensity
      material.userData.uOpacity.value = opacity
      material.opacity = opacity
    }
  })
}
