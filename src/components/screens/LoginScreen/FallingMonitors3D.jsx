/**
 * 3D Falling CRT Monitors Background for Login Screen
 *
 * Creates a dramatic background effect of falling CRT monitors with realistic
 * physics simulation using Rapier physics engine.
 *
 * Attribution:
 * CRT Monitor 3D Model by Jarlan Perez
 * Licensed under CC-BY 3.0 (https://creativecommons.org/licenses/by/3.0/)
 * Source: Poly Pizza (https://poly.pizza/m/8jVB0zIXKCv)
 *
 * IMPORTANT: This file uses WebAssembly (Rapier physics) which doesn't clean up
 * properly with HMR. Force full page reload on changes to prevent memory leaks.
 */

// @refresh reset

import { Canvas, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Physics, RigidBody } from '@react-three/rapier'
import { useMemo, useState, useEffect, useRef } from 'react'
import styled from 'styled-components'
import { useDragInteraction } from '@/hooks'
import { useDespawnAnimation } from '@/hooks'
import { useMonitorSpawner } from '@/hooks'
import { cloneAndPrepareCRTScene } from './utils/crtMaterialUtils'
import {
  MAX_MONITORS,
  SPAWN_INTERVAL,
  INITIAL_SPAWN_COUNT,
  PHYSICS,
  CAMERA,
  LIGHTING
} from './config/fallingMonitorsConfig'

// ============================================================================
// Styled Components
// ============================================================================

const CanvasContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: auto;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
`

// ============================================================================
// Component: CRTMonitor
// ============================================================================

/**
 * Individual CRT monitor with physics body
 * Uses a cuboid collider — a CRT is essentially a box, and cuboid-cuboid
 * contacts are Rapier's cheapest narrow-phase path
 *
 * @param {Object} props
 * @param {number[]} props.position - [x, y, z] position in 3D space
 * @param {number[]} props.rotation - [x, y, z] rotation in radians
 * @param {number} props.scale - Uniform scale factor
 * @param {boolean} props.isDespawning - Whether this monitor is being removed
 */
function CRTMonitor({ position, rotation, scale, isDespawning }) {
  const { scene } = useGLTF('/CRT_Monitor.glb')
  const rigidBodyRef = useRef()

  // Clone scene to create independent instance for this monitor with vaporwave shader
  const clonedScene = useMemo(() => cloneAndPrepareCRTScene(scene), [scene])

  // Drag interaction hook
  const { handlePointerDown } = useDragInteraction(rigidBodyRef)

  // Despawn animation hook
  useDespawnAnimation(isDespawning, clonedScene)

  // Cleanup: dispose the cloned materials on unmount.
  // Geometry is NOT disposed — scene.clone() shares geometry with the useGLTF
  // cache, so disposing it here would delete GPU buffers still in use by
  // every other monitor.
  useEffect(() => {
    return () => {
      if (clonedScene) {
        clonedScene.traverse((child) => {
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

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={position}
      rotation={rotation}
      restitution={PHYSICS.RESTITUTION}
      friction={PHYSICS.FRICTION}
      mass={PHYSICS.MASS}
      colliders="cuboid"
    >
      <primitive
        object={clonedScene}
        scale={scale}
        onPointerDown={handlePointerDown}
      />
    </RigidBody>
  )
}

// ============================================================================
// Component: Boundaries
// ============================================================================

/**
 * Invisible collision boundaries that box in the monitors
 * Includes floor and four walls
 *
 * @param {Object} props
 * @param {number} props.width - Width of the boundary box
 * @param {number} props.height - Height of the boundary box
 * @param {number} props.depth - Depth of the boundary box
 * @param {number} props.floorY - Y position of the floor
 */
function Boundaries({ width, height, depth, floorY }) {
  const wallThickness = 1
  const centerY = floorY + height / 2

  return (
    <>
      {/* Floor */}
      <RigidBody type="fixed" position={[0, floorY, 0]}>
        <mesh>
          <boxGeometry args={[width, wallThickness, depth]} />
          <meshStandardMaterial visible={false} />
        </mesh>
      </RigidBody>

      {/* Left wall */}
      <RigidBody type="fixed" position={[-width / 2, centerY, 0]}>
        <mesh>
          <boxGeometry args={[wallThickness, height, depth]} />
          <meshStandardMaterial visible={false} />
        </mesh>
      </RigidBody>

      {/* Right wall */}
      <RigidBody type="fixed" position={[width / 2, centerY, 0]}>
        <mesh>
          <boxGeometry args={[wallThickness, height, depth]} />
          <meshStandardMaterial visible={false} />
        </mesh>
      </RigidBody>

      {/* Back wall */}
      <RigidBody type="fixed" position={[0, centerY, -depth / 2]}>
        <mesh>
          <boxGeometry args={[width, height, wallThickness]} />
          <meshStandardMaterial visible={false} />
        </mesh>
      </RigidBody>

      {/* Front wall */}
      <RigidBody type="fixed" position={[0, centerY, depth / 2]}>
        <mesh>
          <boxGeometry args={[width, height, wallThickness]} />
          <meshStandardMaterial visible={false} />
        </mesh>
      </RigidBody>
    </>
  )
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Calculate responsive dimensions based on viewport
 * @param {number} viewportWidth - Viewport width in pixels
 * @param {number} viewportHeight - Viewport height in pixels
 * @returns {Object} Calculated dimensions for scene
 */
function calculateDimensions(viewportWidth, viewportHeight) {
  // Calculate aspect ratio
  const aspectRatio = viewportWidth / viewportHeight

  // Base scale on viewport width (smaller of width/height)
  const baseScale = Math.min(viewportWidth, viewportHeight) / 800

  // Camera settings
  const cameraY = CAMERA.POSITION[1] // 5
  const cameraZ = CAMERA.POSITION[2] // 15
  const fov = CAMERA.FOV // 50 degrees

  // Calculate visible height at Z=0 plane based on camera FOV
  const vFOV = (fov * Math.PI) / 180 // Convert to radians
  const visibleHeight = 2 * Math.tan(vFOV / 2) * cameraZ
  const visibleWidth = visibleHeight * aspectRatio

  // Calculate Y range visible on screen
  // Camera is at Y=5 looking at Y=0, so visible Y range is approximately:
  const visibleYBottom = cameraY - visibleHeight / 2
  const visibleYTop = cameraY + visibleHeight / 2

  // Boundary dimensions - Make larger than visible to catch all monitors
  const width = visibleWidth * 1.2 // Larger than visible to ensure no gaps
  const height = visibleYTop - visibleYBottom
  const depth = 20 // Deeper boundaries
  const floorY = visibleYBottom - 0.5 // Floor slightly below visible screen

  // Monitor scale relative to screen size
  const monitorScaleMin = 1.6 * baseScale
  const monitorScaleMax = 2.88 * baseScale

  // Spawn area (slightly smaller than boundaries)
  const spawnWidth = width * 0.8
  const spawnDepth = depth * 0.8
  const spawnYMin = visibleYTop - 5
  const spawnYMax = visibleYTop + 10 // Start above screen

  return {
    boundary: { width, height, depth, floorY },
    spawn: { width: spawnWidth, depth: spawnDepth, yMin: spawnYMin, yMax: spawnYMax },
    monitorScale: { min: monitorScaleMin, max: monitorScaleMax },
  }
}

/**
 * Generate a single random monitor configuration
 * @param {number} id - Unique ID for this monitor
 * @param {Object} dimensions - Scene dimensions
 * @returns {Object} Monitor configuration
 */
function generateMonitor(id, dimensions) {
  const { spawn, monitorScale } = dimensions

  return {
    id,
    position: [
      (Math.random() - 0.5) * spawn.width,
      spawn.yMax, // Always spawn at the top
      (Math.random() - 0.5) * spawn.depth,
    ],
    rotation: [
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI,
    ],
    scale: monitorScale.min + Math.random() * (monitorScale.max - monitorScale.min),
    isDespawning: false,
  }
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * Scene content with responsive dimensions and continuous monitor spawning
 */
function Scene() {
  const { viewport } = useThree()
  const [dimensions, setDimensions] = useState(null)
  const [pageHidden, setPageHidden] = useState(document.hidden)

  // Calculate dimensions based on viewport
  useEffect(() => {
    const dims = calculateDimensions(window.innerWidth, window.innerHeight)
    setDimensions(dims)
  }, [viewport.width, viewport.height])

  // Pause physics while the tab is hidden so bodies don't accumulate energy
  // or interpenetrate while rendering is suspended
  useEffect(() => {
    const onVisibilityChange = () => setPageHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  // Use monitor spawner hook
  const monitors = useMonitorSpawner(
    !!dimensions, // isReady
    dimensions,
    MAX_MONITORS,
    INITIAL_SPAWN_COUNT,
    SPAWN_INTERVAL,
    generateMonitor
  )

  if (!dimensions) return null

  return (
    <>
      {/* Ambient lighting for overall scene illumination */}
      <ambientLight intensity={LIGHTING.AMBIENT_INTENSITY} />

      {/* Directional light for depth and definition */}
      <directionalLight
        position={LIGHTING.DIRECTIONAL_POSITION}
        intensity={LIGHTING.DIRECTIONAL_INTENSITY}
      />

      {/* Physics world with gravity */}
      <Physics gravity={[0, PHYSICS.GRAVITY, 0]} paused={pageHidden}>
        <Boundaries
          width={dimensions.boundary.width}
          height={dimensions.boundary.height}
          depth={dimensions.boundary.depth}
          floorY={dimensions.boundary.floorY}
        />
        {monitors.map((monitor) => (
          <CRTMonitor
            key={monitor.id}
            position={monitor.position}
            rotation={monitor.rotation}
            scale={monitor.scale}
            isDespawning={monitor.isDespawning}
          />
        ))}
      </Physics>
    </>
  )
}

/**
 * 3D falling monitors scene
 * Continuously spawns CRT monitors at random intervals like rain
 * Monitors fall with realistic physics simulation
 * Responsive to screen size with boundaries
 */
function FallingMonitors3D() {
  return (
    <CanvasContainer>
      <Canvas
        camera={{ position: CAMERA.POSITION, fov: CAMERA.FOV }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: 'high-performance',
          stencil: false
        }}
        dpr={[1, 2]}
        frameloop="always"
        style={{ background: 'transparent' }}
      >
        <Scene />
      </Canvas>
    </CanvasContainer>
  )
}

// ============================================================================
// Performance Optimization
// ============================================================================

// Preload GLB model to prevent loading delays
useGLTF.preload('/CRT_Monitor.glb')

export default FallingMonitors3D
