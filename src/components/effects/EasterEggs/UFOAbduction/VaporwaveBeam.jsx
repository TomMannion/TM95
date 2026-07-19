/**
 * Vaporwave Tractor Beam
 *
 * Creates a volumetric light cone with RGB chromatic aberration
 * matching the vaporwave aesthetic from FallingMonitors3D
 */

import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function VaporwaveBeam({ ufoPosition, intensity = 1 }) {
  const beamRef = useRef()
  const particlesRef = useRef()
  const beamScaleRef = useRef(0) // Track beam extension (0 = retracted, 1 = fully extended)
  const intensityRef = useRef(0) // Damped toward the `intensity` target each frame

  // Create beam geometry (cylinder with slight flare at bottom)
  const beamGeometry = useMemo(() => {
    // Create a cylinder with slightly larger bottom radius for subtle flare
    return new THREE.CylinderGeometry(
      1.2,  // radiusTop - narrower at UFO
      1.8,  // radiusBottom - slightly wider at bottom for subtle flare
      8,    // height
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

          // Flowing noise pattern
          float pattern = fbm(vUv * 4.0 + turbulence * 0.5 - vec2(0.0, uTime * 0.4));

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

  // Create particle system for beam
  const particlesGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const positions = []
    const velocities = []
    const count = 200 // More particles for smoother effect

    for (let i = 0; i < count; i++) {
      // Random position within cylinder with slight flare (matching beam shape)
      const angle = Math.random() * Math.PI * 2
      const radiusTop = 1.2
      const radiusBottom = 1.8
      const height = 8
      const t = Math.random()
      const radius = radiusTop + (radiusBottom - radiusTop) * t

      positions.push(
        Math.cos(angle) * radius * (0.6 + Math.random() * 0.4), // Vary radial distance
        t * height - height / 2, // Center around 0
        Math.sin(angle) * radius * (0.6 + Math.random() * 0.4)
      )

      // Store random velocity for each particle
      velocities.push(0.01 + Math.random() * 0.02)
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('velocity', new THREE.Float32BufferAttribute(velocities, 1))
    return geometry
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

  // Cleanup: Dispose of Three.js objects to prevent memory leaks
  useEffect(() => {
    return () => {
      // Dispose beam geometry and material
      if (beamGeometry) beamGeometry.dispose()
      if (beamMaterial) beamMaterial.dispose()

      // Dispose particles geometry and material
      if (particlesGeometry) particlesGeometry.dispose()
      if (particlesMaterial) particlesMaterial.dispose()
    }
  }, [beamGeometry, beamMaterial, particlesGeometry, particlesMaterial])

  // Animation
  useFrame((state, delta) => {
    // Smoothly approach the intensity target (0 or 1) so fades are continuous
    // rather than stepped
    intensityRef.current = THREE.MathUtils.damp(intensityRef.current, intensity, 5, delta)

    if (beamRef.current) {
      // Update shader uniforms
      beamRef.current.material.uniforms.uTime.value = state.clock.getElapsedTime()
      beamRef.current.material.uniforms.uIntensity.value = intensityRef.current

      // Position beam at UFO location
      beamRef.current.position.set(ufoPosition[0], ufoPosition[1], ufoPosition[2])

      // Animate beam extension/retraction based on intensity
      const targetScale = intensity > 0 ? 1 : 0
      beamScaleRef.current = THREE.MathUtils.damp(
        beamScaleRef.current,
        targetScale,
        5, // Damping factor for smooth animation
        delta
      )

      // Apply scale - Y axis for vertical extension, keep X/Z at 1
      beamRef.current.scale.y = beamScaleRef.current

      // Keep the top (narrow point) of the cone at the UFO
      // Cone's center is at its geometric center, so offset down by half height
      const beamHeight = 8 // Full height of cone geometry
      beamRef.current.position.y = ufoPosition[1] - (beamHeight / 2) * beamScaleRef.current
    }

    if (particlesRef.current) {
      // Only animate particles if beam is extended
      if (beamScaleRef.current > 0.1) {
        const positions = particlesRef.current.geometry.attributes.position.array
        const velocities = particlesRef.current.geometry.attributes.velocity.array

        for (let i = 0; i < positions.length; i += 3) {
          const velocity = velocities[i / 3]
          positions[i + 1] += velocity * beamScaleRef.current // Scale velocity with beam

          // Reset particles that reach the top
          if (positions[i + 1] > 4) {
            positions[i + 1] = -4
            // Randomize horizontal position on reset for variety (cylindrical shape)
            const angle = Math.random() * Math.PI * 2
            const t = Math.random()
            const radiusTop = 1.2
            const radiusBottom = 1.8
            const radius = radiusTop + (radiusBottom - radiusTop) * t
            positions[i] = Math.cos(angle) * radius * (0.6 + Math.random() * 0.4)
            positions[i + 2] = Math.sin(angle) * radius * (0.6 + Math.random() * 0.4)
          }
        }

        particlesRef.current.geometry.attributes.position.needsUpdate = true
      }

      // Match beam position
      const beamHeight = 8 // Full height of cone geometry
      particlesRef.current.position.set(
        ufoPosition[0],
        ufoPosition[1] - (beamHeight / 2) * beamScaleRef.current,
        ufoPosition[2]
      )
      particlesRef.current.scale.y = beamScaleRef.current
    }
  })

  return (
    <group>
      {/* Main beam cone */}
      <mesh ref={beamRef} geometry={beamGeometry} material={beamMaterial} rotation={[0, 0, 0]} />

      {/* Particle system */}
      <points ref={particlesRef} geometry={particlesGeometry} material={particlesMaterial} />
    </group>
  )
}
