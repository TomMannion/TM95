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
import { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react'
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

// NOTE: useUFOAbduction's icon-beam delay (3300ms) is derived from
// UFO_ENTER + UFO_POSITION + BEAM_ACTIVATE - keep them in sync
const TIMING = {
  UFO_ENTER: 2400, // 2.2s eased flight + a beat to settle
  UFO_POSITION: 200, // brief hover before the beam fires
  BEAM_ACTIVATE: 500, // 0.5 seconds
  ICON_LIFT: 2000, // 2 seconds - matches the CSS dissolve duration
  BEAM_RETRACT: 500, // beam damps back into the saucer
  UFO_EXIT: 2000 // 1.8s accelerating exit + a small buffer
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
  ufoStartPosition,
  ufoWorldPosRef,
  iconWorldPos,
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
          initialPosition={ufoStartPosition}
          phase={phase}
          worldPosRef={ufoWorldPosRef}
        />
      )}

      {beamActive && (
        <VaporwaveBeam
          ufoWorldRef={ufoWorldPosRef}
          iconPos={iconWorldPos}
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
  const [ufoStartPosition, setUfoStartPosition] = useState([0, 0, 0])
  const [beamActive, setBeamActive] = useState(false)
  const [beamIntensity, setBeamIntensity] = useState(0)
  const timerRef = useRef(null)
  // The saucer's live position, written by UFOModel every frame and read by
  // the beam so it stays attached during flight
  const ufoWorldPosRef = useRef(new THREE.Vector3())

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

  // The icon's world position - where the beam terminates and glows
  const iconWorldPos = useMemo(
    () => screenTo3D(iconPosition.x, iconPosition.y),
    [iconPosition, screenTo3D]
  )

  // Main animation sequence
  useEffect(() => {
    if (!isActive) {
      setPhase(ANIMATION_PHASES.IDLE)
      setBeamActive(false)
      setBeamIntensity(0)
      return
    }

    // Cancellation flag: set on cleanup (unmount, deactivation, or a StrictMode
    // re-run) so the async sequence stops at its next checkpoint instead of
    // running to completion and calling onComplete on an already-reset hook
    let cancelled = false

    const wait = (ms) => new Promise(resolve => {
      timerRef.current = setTimeout(resolve, ms)
    })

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

        // Start off-screen right, fly to the icon. UFOModel takes the start
        // position as an explicit prop, so these can all be set in one batch —
        // no need to wait frames between state updates for mount ordering.
        setUfoStartPosition([rightEdgeWorld[0], rightEdgeWorld[1], 0])
        setUfoPosition([targetX, targetY, targetZ])
        setPhase(ANIMATION_PHASES.UFO_ENTERING)

        // Wait for UFO to arrive
        await wait(TIMING.UFO_ENTER)
        if (cancelled) return

        // Phase 2: UFO hovers above the clicked icon
        setPhase(ANIMATION_PHASES.UFO_POSITIONING)

        // Brief hover before beam activates
        await wait(TIMING.UFO_POSITION)
        if (cancelled) return

        // Phase 3: Activate vaporwave beam. Intensity is a target — the beam
        // damps its uIntensity uniform toward it in its own useFrame.
        setPhase(ANIMATION_PHASES.BEAM_ACTIVATING)
        setBeamActive(true)
        setBeamIntensity(1)
        await wait(TIMING.BEAM_ACTIVATE)
        if (cancelled) return

        // Icon is being "beamed up" (fades out via Desktop.jsx vaporwave effect)
        // Hold beam for dramatic effect while icon fades
        setPhase(ANIMATION_PHASES.ICON_LIFTING)
        await wait(TIMING.ICON_LIFT)
        if (cancelled) return

        // Fade out beam, giving it a moment to retract before unmounting
        setBeamIntensity(0)
        await wait(TIMING.BEAM_RETRACT)
        if (cancelled) return
        setBeamActive(false)

        // Phase 4: UFO exits to left off-screen at random height
        setPhase(ANIMATION_PHASES.UFO_EXITING)
        setUfoPosition([leftEdgeWorld[0], leftEdgeWorld[1], 0]) // Exit WAY off-screen to the left, random height

        await wait(TIMING.UFO_EXIT)
        if (cancelled) return

        // Complete
        setPhase(ANIMATION_PHASES.COMPLETE)
        if (onComplete) {
          onComplete()
        }
      } catch (error) {
        if (cancelled) return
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

    return () => {
      cancelled = true
      clearTimeout(timerRef.current)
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
          ufoStartPosition={ufoStartPosition}
          ufoWorldPosRef={ufoWorldPosRef}
          iconWorldPos={iconWorldPos}
          beamActive={beamActive}
          beamIntensity={beamIntensity}
        />
      </Canvas>
    </CanvasContainer>
  )
}
