/**
 * 3D Falling CRT Monitors Background for Login Screen
 *
 * Creates a dramatic background effect of falling CRT monitors with realistic
 * physics simulation using Rapier physics engine.
 *
 * Rendering is instanced: the GLB's 4 primitives draw as 4 InstancedMeshes
 * sharing 4 materials, regardless of monitor count. Physics bodies are one
 * RigidBody + cuboid collider per monitor; a single frame loop composes each
 * body's transform into the instance matrices and drives the per-instance
 * despawn glitch / phosphor glow attributes.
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

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { useMemo, useState, useEffect, useRef, useCallback, Suspense } from 'react'
import styled from 'styled-components'
import * as THREE from 'three'
import { useDragInteraction } from '@/hooks'
import { useMonitorSpawner } from '@/hooks'
import { prepareInstancedCRTAssets } from './utils/crtMaterialUtils'
import { createDissolveDepthMaterial } from './shaders/vaporwaveShader'
import { SCREEN_GLOW_COLORS } from '@/styles/vaporwavePalette'
import {
  MAX_MONITORS,
  SPAWN_INTERVAL,
  INITIAL_SPAWN_COUNT,
  PHYSICS,
  CAMERA,
  LIGHTING
} from './config/fallingMonitorsConfig'

// ============================================================================
// Constants
// ============================================================================

// Instance pool: the live cap plus headroom for despawn animations in flight
const INSTANCE_CAPACITY = MAX_MONITORS + 16

const DESPAWN_DURATION = 1.4 // seconds, matches the spawner's removal timer
const SCREEN_GLOW_INTENSITY = 1.6 // self-lit tube; no bloom pass (halos fight the flat bg)

// 3x3 tiled video of retro clips the screens sample - built by
// scripts/build-screen-clips.sh; each monitor picks a random cell
const SCREEN_CLIPS_URL = '/screen-clips.webm'
const SCREEN_CELL_COUNT = 9
const TUMBLE_SPEED = 2 // rad/s max initial spin per axis
const DRIFT_SPEED = 1.2 // units/s max initial sideways drift

// Fog blends distant monitors into the flat Win95 teal background
const FOG_COLOR = '#008080'

// Phosphor tints, converted once to linear-space colors for emissive use
const GLOW_COLORS = SCREEN_GLOW_COLORS.map((hex) => new THREE.Color(hex))

// Scratch objects reused by the instancing frame loop (no per-frame GC)
const _position = new THREE.Vector3()
const _quaternion = new THREE.Quaternion()
const _scale = new THREE.Vector3()
const _matrix = new THREE.Matrix4()
const _zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0)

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
// Component: MonitorBody
// ============================================================================

/**
 * Physics body for one monitor - no visual children; rendering happens via
 * the shared InstancedMeshes in MonitorField
 *
 * @param {Object} props
 * @param {Object} props.monitor - Monitor config from the spawner
 * @param {THREE.Box3} props.bounds - Unscaled GLB bounding box
 * @param {Function} props.register - Called with (id, bodyApi) on mount
 * @param {Function} props.unregister - Called with (id) on unmount
 */
function MonitorBody({ monitor, bounds, register, unregister }) {
  const bodyRef = useRef()

  useEffect(() => {
    register(monitor.id, bodyRef.current)
    return () => unregister(monitor.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monitor.id])

  // Cuboid half-extents and center from the GLB bounds, scaled per monitor
  const { args, center } = useMemo(() => {
    const s = monitor.scale
    return {
      args: [
        ((bounds.max.x - bounds.min.x) / 2) * s,
        ((bounds.max.y - bounds.min.y) / 2) * s,
        ((bounds.max.z - bounds.min.z) / 2) * s
      ],
      center: [
        ((bounds.max.x + bounds.min.x) / 2) * s,
        ((bounds.max.y + bounds.min.y) / 2) * s,
        ((bounds.max.z + bounds.min.z) / 2) * s
      ]
    }
  }, [bounds, monitor.scale])

  return (
    <RigidBody
      ref={bodyRef}
      position={monitor.position}
      rotation={monitor.rotation}
      linearVelocity={monitor.linearVelocity}
      angularVelocity={monitor.angularVelocity}
      restitution={PHYSICS.RESTITUTION}
      friction={PHYSICS.FRICTION}
      mass={PHYSICS.MASS}
      colliders={false}
    >
      <CuboidCollider args={args} position={center} />
    </RigidBody>
  )
}

// ============================================================================
// Component: MonitorField
// ============================================================================

/**
 * Renders every monitor through 4 InstancedMeshes (one per GLB primitive)
 * and drives instance matrices + despawn/glow attributes from physics
 *
 * @param {Object} props
 * @param {Array} props.monitors - Monitor configs from the spawner
 */
function MonitorField({ monitors }) {
  const { scene } = useGLTF('/CRT_Monitor.glb')
  const meshRefs = useRef([])
  const bodyMapRef = useRef(new Map())
  const despawnStartRef = useRef(new Map())
  const monitorsRef = useRef(monitors)

  useEffect(() => {
    monitorsRef.current = monitors
  }, [monitors])

  // Shared time uniform + per-instance attribute buffers
  const timeUniform = useMemo(() => ({ value: 0 }), [])
  const instanceAttributes = useMemo(() => {
    const glitch = new THREE.InstancedBufferAttribute(new Float32Array(INSTANCE_CAPACITY), 1)
    const opacity = new THREE.InstancedBufferAttribute(
      new Float32Array(INSTANCE_CAPACITY).fill(1),
      1
    )
    const screenColor = new THREE.InstancedBufferAttribute(
      new Float32Array(INSTANCE_CAPACITY * 3),
      3
    )
    const screenCell = new THREE.InstancedBufferAttribute(
      new Float32Array(INSTANCE_CAPACITY),
      1
    )
    glitch.setUsage(THREE.DynamicDrawUsage)
    opacity.setUsage(THREE.DynamicDrawUsage)
    screenColor.setUsage(THREE.DynamicDrawUsage)
    screenCell.setUsage(THREE.DynamicDrawUsage)
    return { glitch, opacity, screenColor, screenCell }
  }, [])

  // Uniforms for the tiled clip video the screens sample; hasVideo stays 0
  // (static-only tubes) until the video is actually playing
  const screenVideo = useMemo(
    () => ({
      tex: { value: null },
      hasVideo: { value: 0 },
      bounds: { value: new THREE.Vector4(0, 0, 1, 1) }
    }),
    []
  )

  useEffect(() => {
    const video = document.createElement('video')
    video.src = SCREEN_CLIPS_URL
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.crossOrigin = 'anonymous'

    const texture = new THREE.VideoTexture(video)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.generateMipmaps = false

    let cancelled = false
    const onPlaying = () => {
      if (cancelled) return
      screenVideo.tex.value = texture
      screenVideo.hasVideo.value = 1
    }
    video.addEventListener('playing', onPlaying)
    // Muted + playsInline autoplay is allowed; if a browser still blocks it
    // the screens simply keep their static fallback
    video.play().catch(() => {})

    return () => {
      cancelled = true
      video.removeEventListener('playing', onPlaying)
      video.pause()
      video.removeAttribute('src')
      video.load()
      texture.dispose()
      screenVideo.tex.value = null
      screenVideo.hasVideo.value = 0
    }
  }, [screenVideo])

  // 4 geometry/material pairs shared by every monitor
  const { parts, bounds } = useMemo(
    () =>
      prepareInstancedCRTAssets(
        scene,
        instanceAttributes,
        timeUniform,
        SCREEN_GLOW_INTENSITY,
        screenVideo
      ),
    [scene, instanceAttributes, timeUniform, screenVideo]
  )

  // Depth material for the shadow pass so dissolving monitors' shadows
  // dissolve too instead of staying solid and popping out
  const dissolveDepthMaterial = useMemo(
    () => createDissolveDepthMaterial(THREE, timeUniform),
    [timeUniform]
  )

  // The cloned geometries/materials are owned here - dispose on unmount
  useEffect(() => {
    return () => {
      parts.forEach(({ geometry, material }) => {
        geometry.dispose()
        material.dispose()
      })
      dissolveDepthMaterial.dispose()
    }
  }, [parts, dissolveDepthMaterial])

  const register = useCallback((id, body) => {
    bodyMapRef.current.set(id, body)
  }, [])

  const unregister = useCallback((id) => {
    bodyMapRef.current.delete(id)
    despawnStartRef.current.delete(id)
  }, [])

  // Map a pointer event's instanceId back to that monitor's physics body
  const getBodyForInstance = useCallback((instanceId) => {
    const monitor = monitorsRef.current[instanceId]
    return monitor ? bodyMapRef.current.get(monitor.id) : null
  }, [])

  const { handlePointerDown, releaseIfDragging } = useDragInteraction(getBodyForInstance)

  // Compose physics transforms into instance matrices and drive the
  // per-instance despawn glitch/dissolve and screen glow attributes
  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    timeUniform.value = time

    const list = monitorsRef.current
    const count = Math.min(list.length, INSTANCE_CAPACITY)
    const { glitch, opacity, screenColor, screenCell } = instanceAttributes

    for (let i = 0; i < count; i++) {
      const monitor = list[i]
      const body = bodyMapRef.current.get(monitor.id)

      if (body) {
        const t = body.translation()
        const r = body.rotation()
        _position.set(t.x, t.y, t.z)
        _quaternion.set(r.x, r.y, r.z, r.w)
        _scale.setScalar(monitor.scale)
        _matrix.compose(_position, _quaternion, _scale)
      } else {
        // Body not mounted yet - hide the instance this frame
        _matrix.copy(_zeroMatrix)
      }

      let glitchIntensity = 0
      let instanceOpacity = 1
      if (monitor.isDespawning) {
        let start = despawnStartRef.current.get(monitor.id)
        if (start === undefined) {
          start = time
          despawnStartRef.current.set(monitor.id, time)
          if (body) {
            // End any in-flight drag of this monitor FIRST: the drag
            // listeners hold the raw Rapier handle, and this body will be
            // destroyed when the removal timer unmounts it
            releaseIfDragging(body)
            // Freeze the body so the pile settles around the fading monitor
            // instead of jolting when it is removed
            body.setEnabled(false)
          }
        }

        const progress = Math.min((time - start) / DESPAWN_DURATION, 1)
        // Phase 1 (0-65%): RGB glitch ramps up
        // Phase 2 (65-100%): glitch at full, dissolve to nothing
        if (progress < 0.65) {
          glitchIntensity = progress * 1.54
        } else {
          glitchIntensity = 1
          instanceOpacity = Math.max(1 - (progress - 0.65) * 2.86, 0)
        }
      }

      glitch.array[i] = glitchIntensity
      opacity.array[i] = instanceOpacity
      screenCell.array[i] = monitor.screenCell

      const color = monitor.screenColor
      screenColor.array[i * 3] = color.r
      screenColor.array[i * 3 + 1] = color.g
      screenColor.array[i * 3 + 2] = color.b

      for (const mesh of meshRefs.current) {
        if (mesh) mesh.setMatrixAt(i, _matrix)
      }
    }

    glitch.needsUpdate = true
    opacity.needsUpdate = true
    screenColor.needsUpdate = true
    screenCell.needsUpdate = true

    for (const mesh of meshRefs.current) {
      if (!mesh) continue
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      {monitors.map((monitor) => (
        <MonitorBody
          key={monitor.id}
          monitor={monitor}
          bounds={bounds}
          register={register}
          unregister={unregister}
        />
      ))}

      {parts.map((part, index) => (
        <instancedMesh
          key={index}
          ref={(el) => {
            meshRefs.current[index] = el
            if (el) {
              el.count = 0 // Nothing to draw until the frame loop runs
              el.customDepthMaterial = dissolveDepthMaterial
              // Raycasting broad-phase: three lazily computes an InstancedMesh
              // bounding sphere ONCE from a snapshot of the instance matrices
              // and never refreshes it, so pointer events silently stop
              // hitting monitors that have moved. A permanent sphere covering
              // the whole play area lets the per-instance test decide instead.
              el.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 80)
            }
          }}
          args={[part.geometry, part.material, INSTANCE_CAPACITY]}
          castShadow
          receiveShadow
          frustumCulled={false}
          onPointerDown={handlePointerDown}
        />
      ))}
    </>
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
        <CuboidCollider args={[width / 2, wallThickness / 2, depth / 2]} />
      </RigidBody>

      {/* Left wall */}
      <RigidBody type="fixed" position={[-width / 2, centerY, 0]}>
        <CuboidCollider args={[wallThickness / 2, height / 2, depth / 2]} />
      </RigidBody>

      {/* Right wall */}
      <RigidBody type="fixed" position={[width / 2, centerY, 0]}>
        <CuboidCollider args={[wallThickness / 2, height / 2, depth / 2]} />
      </RigidBody>

      {/* Back wall */}
      <RigidBody type="fixed" position={[0, centerY, -depth / 2]}>
        <CuboidCollider args={[width / 2, height / 2, wallThickness / 2]} />
      </RigidBody>

      {/* Front wall */}
      <RigidBody type="fixed" position={[0, centerY, depth / 2]}>
        <CuboidCollider args={[width / 2, height / 2, wallThickness / 2]} />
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
 * @param {boolean} isInitial - Initial batch spawns staggered through the
 *   fall zone instead of all starting at the top
 * @returns {Object} Monitor configuration
 */
function generateMonitor(id, dimensions, isInitial = false) {
  const { spawn, monitorScale } = dimensions

  return {
    id,
    position: [
      (Math.random() - 0.5) * spawn.width,
      isInitial ? spawn.yMin + Math.random() * (spawn.yMax - spawn.yMin) : spawn.yMax,
      (Math.random() - 0.5) * spawn.depth,
    ],
    rotation: [
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI,
    ],
    // A little initial spin and sideways drift so monitors tumble like
    // debris instead of falling rigidly straight down
    angularVelocity: [
      (Math.random() - 0.5) * 2 * TUMBLE_SPEED,
      (Math.random() - 0.5) * 2 * TUMBLE_SPEED,
      (Math.random() - 0.5) * 2 * TUMBLE_SPEED,
    ],
    linearVelocity: [(Math.random() - 0.5) * 2 * DRIFT_SPEED, 0, 0],
    scale: monitorScale.min + Math.random() * (monitorScale.max - monitorScale.min),
    screenColor: GLOW_COLORS[Math.floor(Math.random() * GLOW_COLORS.length)],
    screenCell: Math.floor(Math.random() * SCREEN_CELL_COUNT),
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
      {/* Distant monitors recede into the background gradient's midtone */}
      <fog attach="fog" args={[FOG_COLOR, 18, 42]} />

      {/* Ambient lighting for overall scene illumination */}
      <ambientLight intensity={LIGHTING.AMBIENT_INTENSITY} />

      {/* Directional light for depth, definition, and the pile's shadows */}
      <directionalLight
        position={LIGHTING.DIRECTIONAL_POSITION}
        intensity={LIGHTING.DIRECTIONAL_INTENSITY}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0005}
      />

      {/* Physics world with gravity */}
      <Physics gravity={[0, PHYSICS.GRAVITY, 0]} paused={pageHidden}>
        <Boundaries
          width={dimensions.boundary.width}
          height={dimensions.boundary.height}
          depth={dimensions.boundary.depth}
          floorY={dimensions.boundary.floorY}
        />
        <MonitorField monitors={monitors} />
      </Physics>

      {/* Shadow catcher just above the physics floor - grounds the pile */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, dimensions.boundary.floorY + 0.51, 0]}
        receiveShadow
      >
        <planeGeometry args={[dimensions.boundary.width, dimensions.boundary.depth]} />
        <shadowMaterial transparent opacity={0.28} />
      </mesh>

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
  // Skip the whole effect for users who prefer reduced motion - the login
  // screen works fine over the plain background
  const prefersReducedMotion = useMemo(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    []
  )

  if (prefersReducedMotion) return null

  return (
    <CanvasContainer>
      <Canvas
        shadows
        camera={{ position: CAMERA.POSITION, fov: CAMERA.FOV }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: 'high-performance',
          stencil: false
        }}
        dpr={[1, 1.5]}
        frameloop="always"
        style={{ background: 'transparent' }}
      >
        {/* Suspense INSIDE the Canvas: useGLTF suspends here instead of
            unmounting (and context-losing) the whole Canvas */}
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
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
