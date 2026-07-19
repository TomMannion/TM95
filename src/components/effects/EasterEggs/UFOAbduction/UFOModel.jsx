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

// Flight durations in seconds. The entrance eases out (fast approach that
// settles); the exit eases in (slow lift-off that accelerates away).
const FLIGHT_DURATION = {
  ENTER: 2.2,
  EXIT: 1.8
}

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const easeInCubic = (t) => t * t * t

export default function UFOModel({ position, initialPosition, phase, worldPosRef }) {
  const meshRef = useRef()
  const modelRef = useRef() // Separate ref for the model itself (for spinning)
  const { scene } = useGLTF('/flying_saucer.glb')
  const flightRef = useRef(null) // Active flight: {fromX/Y/Z, startTime, duration, exiting}
  const prevTargetRef = useRef(null)
  const bankRef = useRef(0)

  // Start at the explicit initial position; useFrame damps toward `position`
  // from there. Idempotent, so a StrictMode double-run is harmless.
  useEffect(() => {
    if (meshRef.current) {
      const start = initialPosition || position
      meshRef.current.position.set(start[0], start[1], start[2])
    }
    // Only run on mount - position updates are handled in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Clone the scene to avoid modifying the cached version, and cache the
  // cloned materials so per-frame effects don't need to traverse the scene
  const { clonedScene, materials } = useMemo(() => {
    const clone = scene.clone()
    const clonedMaterials = []

    // Traverse and set up materials
    clone.traverse((child) => {
      if (child.isMesh) {
        // Make materials slightly emissive for a glowing effect
        if (child.material) {
          child.material = child.material.clone()
          child.material.emissive = new THREE.Color(0x0066ff)
          child.material.emissiveIntensity = 0.2
          clonedMaterials.push(child.material)
        }
      }
    })

    return { clonedScene: clone, materials: clonedMaterials }
  }, [scene])

  // Cleanup: dispose the cloned materials on unmount.
  // Geometry is shared with the useGLTF cache and must not be disposed here.
  useEffect(() => {
    return () => {
      materials.forEach(material => material.dispose())
    }
  }, [materials])

  // Animation loop
  useFrame((state, delta) => {
    if (!meshRef.current) return

    const time = state.clock.getElapsedTime()
    const mesh = meshRef.current

    // Spin the model on Y-axis (UFO spinning as it flies)
    // No lookAt - keeps UFO perfectly flat at all screen positions
    // Scaled by delta so the spin rate is the same on 60Hz and 120Hz displays
    if (modelRef.current) {
      modelRef.current.rotation.y += 1.2 * delta
    }

    // A changed target starts a new timed flight from the current position
    const prevTarget = prevTargetRef.current
    if (
      !prevTarget ||
      prevTarget[0] !== position[0] ||
      prevTarget[1] !== position[1] ||
      prevTarget[2] !== position[2]
    ) {
      prevTargetRef.current = [position[0], position[1], position[2]]
      const exiting = phase === ANIMATION_PHASES.UFO_EXITING
      flightRef.current = {
        fromX: mesh.position.x,
        fromY: mesh.position.y,
        fromZ: mesh.position.z,
        progress: 0,
        duration: exiting ? FLIGHT_DURATION.EXIT : FLIGHT_DURATION.ENTER,
        exiting
      }
    }

    let velocityX = 0
    const flight = flightRef.current
    if (flight) {
      // Advance by rendered-frame delta (capped), NOT wall-clock elapsed
      // time: the first-ever activation stalls the main thread on context
      // creation / model parse / shader compilation, and a wall-clock
      // flight would silently complete during the stall - the saucer just
      // appeared at its destination. Frame-based progress turns any stall
      // into brief slow-motion instead.
      flight.progress = Math.min(flight.progress + Math.min(delta, 1 / 30) / flight.duration, 1)
      const t = flight.progress
      const eased = flight.exiting ? easeInCubic(t) : easeOutCubic(t)
      const prevX = mesh.position.x
      mesh.position.x = flight.fromX + (position[0] - flight.fromX) * eased
      mesh.position.y = flight.fromY + (position[1] - flight.fromY) * eased
      mesh.position.z = flight.fromZ + (position[2] - flight.fromZ) * eased
      velocityX = delta > 0 ? (mesh.position.x - prevX) / delta : 0
      if (t >= 1) flightRef.current = null
    } else {
      // Parked above the icon: hold the target with a gentle hover bob,
      // through every beam phase (absolute, so no drift accumulates)
      mesh.position.x = position[0]
      mesh.position.z = position[2]
      mesh.position.y = position[1] + Math.sin(time * 3) * 0.08
    }

    // Bank into the direction of travel, easing back to level when parked
    const targetBank = THREE.MathUtils.clamp(-velocityX * 0.012, -0.25, 0.25)
    bankRef.current = THREE.MathUtils.damp(bankRef.current, targetBank, 4, delta)
    mesh.rotation.z = bankRef.current

    // Publish the actual (not target) position so the beam can attach to it
    if (worldPosRef) {
      worldPosRef.current.copy(mesh.position)
    }

    // Pulse emissive intensity based on phase
    if (phase === ANIMATION_PHASES.BEAM_ACTIVATING || phase === ANIMATION_PHASES.ICON_LIFTING) {
      const pulse = 0.2 + Math.sin(time * 4) * 0.1
      for (const material of materials) {
        material.emissiveIntensity = pulse
      }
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
