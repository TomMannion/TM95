/**
 * UFO Model Component
 *
 * Loads and renders the flying_saucer.glb model with animations and effects
 *
 * 3D Model Attribution:
 * Flying saucer by Poly by Google [CC-BY] (https://creativecommons.org/licenses/by/3.0/)
 * via Poly Pizza (https://poly.pizza/m/b0N_HeT_Ttb)
 */

import { useRef, useMemo, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const ANIMATION_PHASES = {
  IDLE: 'idle',
  UFO_ENTERING: 'ufo_entering',
  UFO_POSITIONING: 'ufo_positioning',
  BEAM_ACTIVATING: 'beam_activating',
  ICON_LIFTING: 'icon_lifting',
  UFO_EXITING: 'ufo_exiting'
}

// Reusable Vector3 to avoid GC - created once outside component
const targetVec = new THREE.Vector3()

export default function UFOModel({ position, phase }) {
  const meshRef = useRef()
  const modelRef = useRef() // Separate ref for the model itself (for spinning)
  const { scene } = useGLTF('/flying_saucer.glb')
  const hasInitialized = useRef(false)

  // Initialize position on first render
  useEffect(() => {
    if (meshRef.current && !hasInitialized.current) {
      meshRef.current.position.set(position[0], position[1], position[2])
      hasInitialized.current = true
    }
    // Only run on mount - position updates are handled in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Clone the scene to avoid modifying the cached version
  const clonedScene = useMemo(() => {
    const clone = scene.clone()

    // Traverse and set up materials
    clone.traverse((child) => {
      if (child.isMesh) {
        // Make materials slightly emissive for a glowing effect
        if (child.material) {
          child.material = child.material.clone()
          child.material.emissive = new THREE.Color(0x0066ff)
          child.material.emissiveIntensity = 0.2
        }
      }
    })

    return clone
  }, [scene])

  // Cleanup: Dispose of Three.js objects to prevent memory leaks
  useEffect(() => {
    return () => {
      if (clonedScene) {
        clonedScene.traverse((child) => {
          // Dispose geometry
          if (child.geometry) {
            child.geometry.dispose()
          }

          // Dispose material(s)
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(material => {
                if (material.dispose) material.dispose()
              })
            } else {
              if (child.material.dispose) child.material.dispose()
            }
          }
        })
      }
    }
  }, [clonedScene])

  // Animation loop
  useFrame((state, delta) => {
    if (!meshRef.current) return

    const time = state.clock.getElapsedTime()

    // Spin the model on Y-axis (UFO spinning as it flies)
    // No lookAt - keeps UFO perfectly flat at all screen positions
    if (modelRef.current) {
      modelRef.current.rotation.y += 0.02
    }

    // Set target position (reuse vector to avoid GC)
    targetVec.set(position[0], position[1], position[2])

    // Calculate distance to target for adaptive damping
    const distance = meshRef.current.position.distanceTo(targetVec)

    // Adaptive damping ONLY for exit (when moving to large negative X)
    // Entrance and positioning use constant smooth damping
    const isExiting = targetVec.x < -20 // Exiting off-screen to the left
    const adaptiveDamping = (isExiting && distance > 5) ? 2.5 : 1

    // Cap delta to prevent stuttering on lag spikes
    const cappedDelta = Math.min(delta, 1 / 30) // Cap at 30fps equivalent

    // Use THREE.MathUtils.damp for frame-rate independent smooth movement
    meshRef.current.position.x = THREE.MathUtils.damp(
      meshRef.current.position.x,
      targetVec.x,
      adaptiveDamping,
      cappedDelta
    )

    meshRef.current.position.y = THREE.MathUtils.damp(
      meshRef.current.position.y,
      targetVec.y,
      adaptiveDamping,
      cappedDelta
    )

    meshRef.current.position.z = THREE.MathUtils.damp(
      meshRef.current.position.z,
      targetVec.z,
      adaptiveDamping,
      cappedDelta
    )

    // Epsilon snapping - when very close, snap to exact position
    const EPSILON = 0.01
    if (Math.abs(meshRef.current.position.x - targetVec.x) < EPSILON) {
      meshRef.current.position.x = targetVec.x
    }
    if (Math.abs(meshRef.current.position.y - targetVec.y) < EPSILON) {
      meshRef.current.position.y = targetVec.y
    }
    if (Math.abs(meshRef.current.position.z - targetVec.z) < EPSILON) {
      meshRef.current.position.z = targetVec.z
    }

    // Only apply hovering when positioned (not during flight)
    const distanceToTarget = meshRef.current.position.distanceTo(targetVec)
    if (distanceToTarget < 0.1 && phase === ANIMATION_PHASES.UFO_POSITIONING) {
      const hoverAmount = Math.sin(time * 3) * 0.03
      meshRef.current.position.y += hoverAmount
    }

    // Pulse emissive intensity based on phase
    if (phase === ANIMATION_PHASES.BEAM_ACTIVATING || phase === ANIMATION_PHASES.ICON_LIFTING) {
      clonedScene.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.emissiveIntensity = 0.2 + Math.sin(time * 4) * 0.1
        }
      })
    }
  })

  return (
    <group ref={meshRef}>
      <group ref={modelRef}>
        {/* No rotation offset - keep model at its natural orientation */}
        <group rotation={[0, 0, 0]}>
          <primitive object={clonedScene} scale={0.08} />

          {/* Point light for UFO glow */}
          <pointLight
            position={[0, 0, 0]}
            color="#00ddff"
            intensity={3}
            distance={30}
          />
        </group>
      </group>
    </group>
  )
}

// Preload the model
useGLTF.preload('/flying_saucer.glb')
