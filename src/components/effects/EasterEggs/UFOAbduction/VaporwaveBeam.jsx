/**
 * Vaporwave Tractor Beam
 *
 * Creates a volumetric light cone with RGB chromatic aberration
 * matching the vaporwave aesthetic from FallingMonitors3D.
 * The cone hangs from the saucer's live position and terminates just past
 * the abducted icon, with a pulsing impact glow where it lands.
 */

import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const BEAM_HEIGHT = 8 // Unscaled cone geometry height
const BEAM_OVERSHOOT = 1.5 // How far past the icon the beam reaches
const PARTICLE_COUNT = 200

export default function VaporwaveBeam({ ufoWorldRef, iconPos, intensity = 0 }) {
  const beamRef = useRef()
  const particlesRef = useRef()
  const glowRef = useRef()
  const beamScaleRef = useRef(0) // Track beam extension (0 = retracted, 1 = fully extended)
  const intensityRef = useRef(0) // Damped toward the `intensity` target each frame

  // Create beam geometry (cylinder with slight flare at bottom)
  const beamGeometry = useMemo(() => {
    // Create a cylinder with slightly larger bottom radius for subtle flare
    return new THREE.CylinderGeometry(
      1.2,  // radiusTop - narrower at UFO
      1.8,  // radiusBottom - slightly wider at bottom for subtle flare
      BEAM_HEIGHT,
      32,   // radialSegments
      1,    // heightSegments
      true  // openEnded
    )
  }, [])

  // Create vaporwave beam material with RGB chromatic aberration
  const beamMaterial = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,

      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uColorShift: { value: 0.1 }
      },

      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;

        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,

      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        uniform float uColorShift;

        varying vec2 vUv;
        varying vec3 vPosition;

        // Improved hash function
        float hash(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.13);
          p3 += dot(p3, p3.yzx + 3.333);
          return fract((p3.x + p3.y) * p3.z);
        }

        // Smooth noise with better interpolation
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);

          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));

          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
        }

        // Fractal Brownian Motion for more complex patterns
        float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;
          float frequency = 1.0;

          for (int i = 0; i < 4; i++) {
            value += amplitude * noise(p * frequency);
            frequency *= 2.0;
            amplitude *= 0.5;
          }
          return value;
        }

        void main() {
          // Distance from center for radial gradient
          float centerDist = abs(vUv.x - 0.5) * 2.0;

          // Vertical gradient (brighter at top near UFO)
          float verticalGradient = pow(1.0 - vUv.y, 1.5);

          // Volumetric core - bright center, fading edges
          float core = 1.0 - centerDist;
          core = pow(core, 2.5);

          // Animated turbulence
          vec2 turbulence = vec2(
            fbm(vUv * 3.0 + vec2(uTime * 0.3, uTime * 0.2)),
            fbm(vUv * 3.0 + vec2(uTime * 0.2, -uTime * 0.3))
          );

          // Flowing noise pattern - drifts around the beam axis (swirl) while
          // streaming downward
          float pattern = fbm(vUv * 4.0 + turbulence * 0.5 + vec2(uTime * 0.6, -uTime * 0.4));

          // Subtle chromatic aberration for sci-fi feel
          float r = verticalGradient * (core + pattern * 0.15);
          float g = verticalGradient * (core + pattern * 0.1) * 0.85;
          float b = verticalGradient * (core + pattern * 0.2) * 1.1;

          // Cool cyan/blue sci-fi color palette
          vec3 color = vec3(
            r * 0.4 + b * 0.3,  // Touch of cyan-purple
            g * 0.7 + b * 0.5,  // Green-blue
            b * 1.0             // Strong blue
          );

          // Main alpha from core and gradient
          float alpha = core * verticalGradient * uIntensity;

          // Add subtle pattern to alpha
          alpha += pattern * 0.1 * uIntensity;

          // Smooth edge falloff
          float edgeFade = 1.0 - smoothstep(0.3, 1.0, centerDist);
          alpha *= edgeFade;

          // Bottom fade (smoother and more gradual)
          float bottomFade = smoothstep(0.0, 0.35, vUv.y);
          alpha *= bottomFade;

          // Top fade (subtle)
          float topFade = 1.0 - smoothstep(0.85, 1.0, vUv.y);
          alpha *= topFade;

          // Reduce overall alpha for subtlety
          alpha *= 0.4;

          gl_FragColor = vec4(color, alpha);
        }
      `
    })

    return material
    // The material is created once; the live intensity is pushed via the
    // uIntensity uniform in useFrame, never by recreating the material
  }, [])

  // Particle system: each particle spirals up the cone on its own helix
  const particles = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const velocities = new Float32Array(PARTICLE_COUNT)
    const angles = new Float32Array(PARTICLE_COUNT)
    const radii = new Float32Array(PARTICLE_COUNT)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Random position within the cone (radius grows toward the bottom)
      const angle = Math.random() * Math.PI * 2
      const t = Math.random()
      const radius = (1.2 + 0.6 * t) * (0.6 + Math.random() * 0.4)

      angles[i] = angle
      radii[i] = radius
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = t * BEAM_HEIGHT - BEAM_HEIGHT / 2 // Center around 0
      positions[i * 3 + 2] = Math.sin(angle) * radius

      // Rise speed per 60fps frame; also drives the helix rate
      velocities[i] = 0.01 + Math.random() * 0.02
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { geometry, velocities, angles, radii }
  }, [])

  const particlesMaterial = useMemo(() => {
    return new THREE.PointsMaterial({
      color: 0x00ccff, // Softer cyan-blue
      size: 0.05, // Smaller, more subtle particles
      transparent: true,
      opacity: 0.3, // More transparent
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  }, [])

  // Impact glow: a soft pulsing splash of beam light at the icon
  const glowGeometry = useMemo(() => new THREE.CircleGeometry(1.4, 32), [])
  const glowMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,

      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 }
      },

      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,

      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        varying vec2 vUv;

        void main() {
          float dist = length(vUv - 0.5) * 2.0;
          float pulse = 0.8 + 0.2 * sin(uTime * 5.0);
          float alpha = pow(max(1.0 - dist, 0.0), 2.0) * uIntensity * pulse * 0.6;
          // Cyan core drifting to purple at the rim
          vec3 color = mix(vec3(0.0, 0.87, 1.0), vec3(0.73, 0.4, 1.0), dist * 0.6);
          gl_FragColor = vec4(color, alpha);
        }
      `
    })
  }, [])

  // Cleanup: Dispose of Three.js objects to prevent memory leaks
  useEffect(() => {
    return () => {
      if (beamGeometry) beamGeometry.dispose()
      if (beamMaterial) beamMaterial.dispose()
      if (particles) particles.geometry.dispose()
      if (particlesMaterial) particlesMaterial.dispose()
      if (glowGeometry) glowGeometry.dispose()
      if (glowMaterial) glowMaterial.dispose()
    }
  }, [beamGeometry, beamMaterial, particles, particlesMaterial, glowGeometry, glowMaterial])

  // Animation
  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime()

    // Smoothly approach the intensity target (0 or 1) so fades are continuous
    // rather than stepped
    intensityRef.current = THREE.MathUtils.damp(intensityRef.current, intensity, 5, delta)

    // Follow the saucer's actual (damped/eased) position, not its target,
    // so the beam never detaches during flight
    const ufoPos = ufoWorldRef.current

    // Extend the cone from the saucer to just past the icon
    const beamLength = Math.max(ufoPos.y - iconPos[1] + BEAM_OVERSHOOT, 0.5)
    const targetScale = intensity > 0 ? beamLength / BEAM_HEIGHT : 0
    beamScaleRef.current = THREE.MathUtils.damp(beamScaleRef.current, targetScale, 5, delta)

    if (beamRef.current) {
      beamRef.current.material.uniforms.uTime.value = time
      beamRef.current.material.uniforms.uIntensity.value = intensityRef.current

      // Keep the top (narrow point) of the cone at the UFO: the cone's origin
      // is its geometric center, so offset down by half the scaled height
      beamRef.current.scale.y = beamScaleRef.current
      beamRef.current.position.set(
        ufoPos.x,
        ufoPos.y - (BEAM_HEIGHT / 2) * beamScaleRef.current,
        ufoPos.z
      )
    }

    if (particlesRef.current) {
      // Only animate particles if beam is extended
      if (beamScaleRef.current > 0.1) {
        const positionAttr = particlesRef.current.geometry.attributes.position
        const arr = positionAttr.array
        const { velocities, angles, radii } = particles
        // Velocities are tuned per 60fps frame; delta is capped so a tab
        // refocus mid-abduction doesn't teleport particles in one step
        const frames = Math.min(delta, 1 / 30) * 60

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          // Rise and spiral around the beam axis
          arr[i * 3 + 1] += velocities[i] * beamScaleRef.current * frames
          angles[i] += velocities[i] * 2.5 * frames
          arr[i * 3] = Math.cos(angles[i]) * radii[i]
          arr[i * 3 + 2] = Math.sin(angles[i]) * radii[i]

          // Recycle particles that reach the top
          if (arr[i * 3 + 1] > BEAM_HEIGHT / 2) {
            arr[i * 3 + 1] = -BEAM_HEIGHT / 2
            const t = Math.random()
            angles[i] = Math.random() * Math.PI * 2
            radii[i] = (1.2 + 0.6 * t) * (0.6 + Math.random() * 0.4)
          }
        }

        positionAttr.needsUpdate = true
      }

      // Match beam position and extension
      particlesRef.current.position.set(
        ufoPos.x,
        ufoPos.y - (BEAM_HEIGHT / 2) * beamScaleRef.current,
        ufoPos.z
      )
      particlesRef.current.scale.y = beamScaleRef.current
    }

    if (glowRef.current) {
      glowRef.current.material.uniforms.uTime.value = time
      glowRef.current.material.uniforms.uIntensity.value = intensityRef.current
    }
  })

  return (
    <group>
      {/* Main beam cone */}
      <mesh ref={beamRef} geometry={beamGeometry} material={beamMaterial} />

      {/* Particle system */}
      <points ref={particlesRef} geometry={particles.geometry} material={particlesMaterial} />

      {/* Impact glow at the icon */}
      <mesh
        ref={glowRef}
        geometry={glowGeometry}
        material={glowMaterial}
        position={[iconPos[0], iconPos[1], 0]}
      />
    </group>
  )
}
