/**
 * 3D UFO Abduction Easter Egg
 *
 * Creates a 3D UFO that flies in, abducts a desktop icon with a vaporwave-style
 * tractor beam, then flies away. The icon returns after the abduction.
 *
 * Trigger: Double-click the Alien.png file on desktop
 * Effect: UFO → Vaporwave beam → Icon levitation → Respawn
 *
 * 3D Model Attribution:
 * Flying saucer by Poly by Google [CC-BY] (https://creativecommons.org/licenses/by/3.0/)
 * via Poly Pizza (https://poly.pizza/m/b0N_HeT_Ttb)
 */

import { Canvas } from '@react-three/fiber'
import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import styled from 'styled-components'
import * as THREE from 'three'
import UFOModel from './UFOModel'
import VaporwaveBeam from './VaporwaveBeam'

// ============================================================================
// Constants
// ============================================================================

const ANIMATION_PHASES = {
  IDLE: 'idle',
  UFO_ENTERING: 'ufo_entering',
  UFO_POSITIONING: 'ufo_positioning',
  BEAM_ACTIVATING: 'beam_activating',
  ICON_LIFTING: 'icon_lifting',
  UFO_EXITING: 'ufo_exiting',
  ICON_RESPAWNING: 'icon_respawning',
  COMPLETE: 'complete'
}

const TIMING = {
  UFO_ENTER: 4000, // 4 seconds - faster entrance with adaptive damping
  UFO_POSITION: 500, // 0.5 seconds
  BEAM_ACTIVATE: 500, // 0.5 seconds
  ICON_LIFT: 2000, // 2 seconds
  UFO_EXIT: 4000, // 4 seconds - faster exit to match entrance
  ICON_RESPAWN: 1000 // 1 second
}

const CAMERA = {
  POSITION: [0, 3, 25], // Camera position
  ZOOM: 40 // Orthographic zoom level - lower = smaller objects in our setup
}

// ============================================================================
// Styled Components
// ============================================================================

const CanvasContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  pointer-events: none;
  opacity: ${props => props.$isActive ? 1 : 0};
  transition: opacity 0.3s ease-in-out;
`

// ============================================================================
// Scene Component (has access to camera via useThree)
// ============================================================================

function UFOScene({
  phase,
  ufoPosition,
  beamActive,
  beamIntensity
}) {
  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />

      {phase !== ANIMATION_PHASES.IDLE && (
        <UFOModel
          position={ufoPosition}
          phase={phase}
        />
      )}

      {beamActive && (
        <VaporwaveBeam
          ufoPosition={ufoPosition}
          intensity={beamIntensity}
        />
      )}
    </Suspense>
  )
}

// ============================================================================
// Main Component
// ============================================================================

export default function UFOAbduction3D({
  isActive,
  iconPosition,
  onComplete
}) {
  const [phase, setPhase] = useState(ANIMATION_PHASES.IDLE)
  const [ufoPosition, setUfoPosition] = useState([0, 0, 0])
  const [beamActive, setBeamActive] = useState(false)
  const [beamIntensity, setBeamIntensity] = useState(0)
  const timerRef = useRef(null)
  const hasStartedRef = useRef(false) // Track if animation has started

  // Convert screen coordinates to 3D world coordinates for orthographic camera
  const screenTo3D = useCallback((screenX, screenY, targetZ = 0) => {
    // Match R3F's orthographic camera setup
    const width = window.innerWidth
    const height = window.innerHeight
    const zoom = CAMERA.ZOOM
    const aspect = width / height

    // R3F uses viewport height for orthographic frustum
    const frustumHeight = height
    const frustumWidth = frustumHeight * aspect

    // Convert screen pixel to world coordinate
    // Screen center (width/2, height/2) maps to world origin (0, 0)
    const worldX = ((screenX / width) - 0.5) * (frustumWidth / zoom)
    const worldY = (0.5 - (screenY / height)) * (frustumHeight / zoom)

    return [worldX, worldY, targetZ]
  }, [])

  // Main animation sequence
  useEffect(() => {
    if (!isActive) {
      setPhase(ANIMATION_PHASES.IDLE)
      setBeamActive(false)
      setBeamIntensity(0)
      hasStartedRef.current = false // Reset for next activation
      return
    }

    // Only run animation sequence ONCE per activation
    if (hasStartedRef.current) {
      return
    }

    hasStartedRef.current = true

    // Clear any existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    // Start animation sequence - Fly in, position above icon, fly out
    const runSequence = async () => {
      try {
        // Calculate target position above icon FIRST
        const iconWorldPos = screenTo3D(iconPosition.x, iconPosition.y)
        const targetX = iconWorldPos[0]
        const targetY = iconWorldPos[1] + 2.5 // Position closer above the icon for beam animation
        const targetZ = iconWorldPos[2]

        // Calculate off-screen positions based on viewport width
        // Randomize vertical entry/exit positions (20% to 80% of screen height)
        const randomEntryY = window.innerHeight * (0.2 + Math.random() * 0.6)
        const randomExitY = window.innerHeight * (0.2 + Math.random() * 0.6)

        // Screen edges in 3D world coordinates (with extra padding to ensure fully off-screen)
        const rightEdgeWorld = screenTo3D(window.innerWidth + 200, randomEntryY)
        const leftEdgeWorld = screenTo3D(-600, randomExitY) // Exit much further left so it doesn't slow down

        // IMPORTANT: Set position to starting point FIRST, then change phase
        // This ensures UFOModel mounts with the correct starting position
        setUfoPosition([rightEdgeWorld[0], rightEdgeWorld[1], 0]) // Start WAY off-screen to the right, random height

        // Wait a frame for position state to update
        await new Promise(resolve => setTimeout(resolve, 16))

        // NOW change phase to make UFOModel render
        setPhase(ANIMATION_PHASES.UFO_ENTERING)

        // Wait another frame for UFOModel to mount and read the position
        await new Promise(resolve => setTimeout(resolve, 100))

        // Now set target to icon position - UFO will smoothly fly there!
        setUfoPosition([targetX, targetY, targetZ])

        // Wait for UFO to arrive
        await new Promise((resolve) => {
          timerRef.current = setTimeout(resolve, TIMING.UFO_ENTER)
        })

        // Phase 2: UFO hovers above the clicked icon
        setPhase(ANIMATION_PHASES.UFO_POSITIONING)

        // Brief hover before beam activates
        await new Promise(resolve => {
          timerRef.current = setTimeout(resolve, 200)
        })

        // Phase 3: Activate vaporwave beam
        setPhase(ANIMATION_PHASES.BEAM_ACTIVATING)
        setBeamActive(true)

        // Fade in beam intensity (beam extends downward)
        for (let i = 0; i <= 10; i++) {
          setBeamIntensity(i / 10)
          await new Promise(resolve => setTimeout(resolve, 50))
        }

        // Icon is being "beamed up" (fades out via Desktop.jsx vaporwave effect)
        // Hold beam for dramatic effect while icon fades
        setPhase(ANIMATION_PHASES.ICON_LIFTING)
        await new Promise(resolve => {
          timerRef.current = setTimeout(resolve, 2000)
        })

        // Fade out beam
        for (let i = 10; i >= 0; i--) {
          setBeamIntensity(i / 10)
          await new Promise(resolve => setTimeout(resolve, 50))
        }

        setBeamActive(false)

        // Phase 4: UFO exits to left off-screen at random height
        setPhase(ANIMATION_PHASES.UFO_EXITING)
        setUfoPosition([leftEdgeWorld[0], leftEdgeWorld[1], 0]) // Exit WAY off-screen to the left, random height

        await new Promise(resolve => {
          timerRef.current = setTimeout(resolve, TIMING.UFO_EXIT)
        })

        // Complete
        setPhase(ANIMATION_PHASES.COMPLETE)
        if (onComplete) {
          onComplete()
        }
      } catch (error) {
        console.error('Error in UFO animation sequence:', error)
        // Reset state on error
        setPhase(ANIMATION_PHASES.IDLE)
        setBeamActive(false)
        if (onComplete) {
          onComplete()
        }
      }
    }

    runSequence()

    // DON'T clear timeout on cleanup - let the animation complete!
    // The animation will clean up when it finishes or when isActive becomes false
    return () => {
      // Only clear if we're actually becoming inactive
      if (!isActive && timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
    // Only depend on isActive - iconPosition is captured in closure when isActive becomes true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive])

  if (!isActive) return null

  return (
    <CanvasContainer $isActive={isActive}>
      <Canvas
        orthographic
        camera={{
          position: CAMERA.POSITION,
          zoom: CAMERA.ZOOM
        }}
        gl={{ alpha: true }}
        style={{ pointerEvents: 'none' }}
      >
        <UFOScene
          phase={phase}
          ufoPosition={ufoPosition}
          beamActive={beamActive}
          beamIntensity={beamIntensity}
        />
      </Canvas>
    </CanvasContainer>
  )
}
