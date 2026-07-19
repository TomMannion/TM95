/**
 * Vaporwave Tractor Beam
 *
 * A fake-volumetric light cone: two nested shells (hot core + soft outer
 * halo) whose density is view-dependent - fragments facing the camera glow,
 * silhouettes melt away - so the beam reads as a volume from any angle
 * instead of a gradient painted on a tube. Energy rings travel UP the cone
 * (it pulls), angular striations swirl in opposite directions per shell for
 * parallax, and the whole beam sways gently from its anchor at the saucer.
 * It terminates just past the abducted icon, with a pulsing impact glow.
 */

import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const BEAM_HEIGHT = 8 // Unscaled cone geometry height
const BEAM_OVERSHOOT = 1.5 // How far past the icon the beam reaches
const PARTICLE_COUNT = 200
const MOTE_COUNT = 70 // Light specks drifting up around the outside of the beam

const beamVertexShader = `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vViewNormal;

  void main() {
    vUv = uv;
    vViewNormal = normalMatrix * normal;

    // Gentle sway, strongest at the bottom (uv.y = 0), anchored at the
    // saucer (uv.y = 1) so the cone feels alive without detaching
    vec3 swayed = position;
    float swayWeight = 1.0 - uv.y;
    swayed.x += sin(uTime * 1.3 + position.y * 0.6) * 0.10 * swayWeight;
    swayed.z += cos(uTime * 1.1 + position.y * 0.5) * 0.06 * swayWeight;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(swayed, 1.0);
  }
`

const beamFragmentShader = `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uShell; // 0 = inner core, 1 = outer halo

  varying vec2 vUv;
  varying vec3 vViewNormal;

  #define TWO_PI 6.28318530718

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
    float time = mod(uTime, 300.0);
    bool isOuter = uShell > 0.5;

    // View-dependent density: surface facing the camera accumulates "depth"
    // through the volume; silhouettes (normal perpendicular to view) fade to
    // nothing, so the cone has no hard edges from any angle
    float facing = abs(normalize(vViewNormal).z);
    float body = pow(facing, isOuter ? 1.6 : 1.1);

    // Vertical envelope: light falls off with distance from the source -
    // brightest at the saucer (uv.y = 1), dimming toward the mouth
    float verticalGradient = pow(vUv.y, 1.15);

    // Energy rings traveling UP the beam - the tractor pull. The core's
    // rings run faster than the halo's for depth between the layers.
    float ringSpeed = isOuter ? 2.1 : 3.4;
    float rings = 0.80 + 0.20 * sin(vUv.y * 16.0 - time * ringSpeed);

    // Angular light-shaft striations, periodic in the wrap angle (seamless)
    // with an fbm-warped phase so they shimmer; the two shells swirl in
    // opposite directions for parallax
    float swirlDir = isOuter ? 1.0 : -1.0;
    float striationFreq = isOuter ? 5.0 : 3.0;
    float striations = 0.72 + 0.28 * sin(
      vUv.x * TWO_PI * striationFreq
      + swirlDir * time * 1.1
      + fbm(vec2(vUv.x * 3.0, vUv.y * 2.0 - time * 0.35)) * 2.6
    );

    // Rising turbulence for the volumetric texture
    float pattern = fbm(vUv * vec2(3.0, 4.0) + vec2(swirlDir * time * 0.2, -time * 0.45));

    // Cyan/blue vaporwave palette; the core burns hotter and whiter
    vec3 haloColor = vec3(0.30, 0.62, 1.0);
    vec3 coreColor = vec3(0.62, 0.90, 1.0);
    vec3 color = isOuter ? haloColor : coreColor;
    color += pattern * vec3(0.10, 0.06, 0.16); // faint magenta-purple sparkle
    color *= 0.85 + 0.3 * rings;

    // Density composition
    float alpha = body * verticalGradient * rings * striations * uIntensity;
    alpha += pattern * 0.08 * body * uIntensity;

    // Long soft fade at the mouth and a subtle fade tucked under the saucer
    alpha *= smoothstep(0.0, 0.45, vUv.y);
    alpha *= 1.0 - smoothstep(0.85, 1.0, vUv.y);

    // Per-shell strength, tuned so core + halo together match the old
    // beam's overall brightness
    alpha *= isOuter ? 0.30 : 0.5;

    gl_FragColor = vec4(color, alpha);
  }
`

export default function VaporwaveBeam({ ufoWorldRef, iconPos, intensity = 0 }) {
  const beamGroupRef = useRef()
  const particlesRef = useRef()
  const motesRef = useRef()
  const glowRef = useRef()
  const beamScaleRef = useRef(0) // Track beam extension (0 = retracted, 1 = fully extended)
  const intensityRef = useRef(0) // Damped toward the `intensity` target each frame

  // Uniform objects shared by both shells - written once per frame
  const sharedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 }
    }),
    []
  )

  // Nested cone shells: a hot narrow core inside the wide soft halo,
  // both flaring slightly toward the mouth
  const beamGeometries = useMemo(() => {
    const outer = new THREE.CylinderGeometry(1.2, 1.8, BEAM_HEIGHT, 32, 1, true)
    const inner = new THREE.CylinderGeometry(0.55, 0.95, BEAM_HEIGHT, 32, 1, true)
    return { outer, inner }
  }, [])

  const beamMaterials = useMemo(() => {
    const makeShell = (shell) =>
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        uniforms: {
          uTime: sharedUniforms.uTime,
          uIntensity: sharedUniforms.uIntensity,
          uShell: { value: shell }
        },
        vertexShader: beamVertexShader,
        fragmentShader: beamFragmentShader
      })

    return { outer: makeShell(1), inner: makeShell(0) }
  }, [sharedUniforms])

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

  // Motes: bigger, brighter light specks lifting up AROUND the beam - the
  // classic abduction look. They spawn outside the cone, spiral slowly, and
  // get drawn inward as they rise toward the saucer.
  const motes = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(MOTE_COUNT * 3)
    const sizes = new Float32Array(MOTE_COUNT)
    const angles = new Float32Array(MOTE_COUNT)
    const baseRadii = new Float32Array(MOTE_COUNT)
    const riseSpeeds = new Float32Array(MOTE_COUNT)
    const spinSpeeds = new Float32Array(MOTE_COUNT)

    for (let i = 0; i < MOTE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2
      const baseRadius = 2.0 + Math.random() * 1.4 // Outside the cone
      const y = Math.random() * BEAM_HEIGHT - BEAM_HEIGHT / 2

      angles[i] = angle
      baseRadii[i] = baseRadius
      riseSpeeds[i] = 0.005 + Math.random() * 0.008 // Slower than beam particles
      spinSpeeds[i] = (0.4 + Math.random() * 0.5) * (Math.random() < 0.5 ? 1 : -1)
      sizes[i] = 3.5 + Math.random() * 4.5 // Pixel sizes for gl_PointSize

      const h = (y + BEAM_HEIGHT / 2) / BEAM_HEIGHT
      const radius = baseRadius * (1 - 0.35 * h)
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(angle) * radius
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    return { geometry, angles, baseRadii, riseSpeeds, spinSpeeds }
  }, [])

  const motesMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,

      uniforms: {
        uIntensity: sharedUniforms.uIntensity
      },

      vertexShader: `
        attribute float aSize;
        varying float vFade;

        void main() {
          // Fade in near the spawn height and out approaching the saucer,
          // so recycling never pops
          float h = (position.y + ${(BEAM_HEIGHT / 2).toFixed(1)}) / ${BEAM_HEIGHT.toFixed(1)};
          vFade = smoothstep(0.0, 0.18, h) * (1.0 - smoothstep(0.72, 1.0, h));

          gl_PointSize = aSize;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,

      fragmentShader: `
        uniform float uIntensity;
        varying float vFade;

        void main() {
          vec2 offset = gl_PointCoord - 0.5;
          float dist = length(offset) * 2.0;
          float alpha = pow(max(1.0 - dist, 0.0), 1.8) * vFade * uIntensity * 0.85;
          // Cool cyan-white sparkle with a violet whisper toward the rim
          vec3 color = mix(vec3(0.6, 0.95, 1.0), vec3(0.8, 0.7, 1.0), dist * 0.5);
          gl_FragColor = vec4(color, alpha);
        }
      `
    })
  }, [sharedUniforms])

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
      beamGeometries.outer.dispose()
      beamGeometries.inner.dispose()
      beamMaterials.outer.dispose()
      beamMaterials.inner.dispose()
      if (particles) particles.geometry.dispose()
      if (particlesMaterial) particlesMaterial.dispose()
      if (motes) motes.geometry.dispose()
      if (motesMaterial) motesMaterial.dispose()
      if (glowGeometry) glowGeometry.dispose()
      if (glowMaterial) glowMaterial.dispose()
    }
  }, [beamGeometries, beamMaterials, particles, particlesMaterial, motes, motesMaterial, glowGeometry, glowMaterial])

  // Animation
  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime()

    // Motion is tuned per 60fps frame; delta is capped so a tab refocus
    // mid-abduction doesn't teleport particles in one step
    const frames = Math.min(delta, 1 / 30) * 60

    // Smoothly approach the intensity target (0 or 1) so fades are continuous
    // rather than stepped
    intensityRef.current = THREE.MathUtils.damp(intensityRef.current, intensity, 5, delta)
    sharedUniforms.uTime.value = time
    sharedUniforms.uIntensity.value = intensityRef.current

    // Follow the saucer's actual (damped/eased) position, not its target,
    // so the beam never detaches during flight
    const ufoPos = ufoWorldRef.current

    // Extend the cone from the saucer to just past the icon
    const beamLength = Math.max(ufoPos.y - iconPos[1] + BEAM_OVERSHOOT, 0.5)
    const targetScale = intensity > 0 ? beamLength / BEAM_HEIGHT : 0
    beamScaleRef.current = THREE.MathUtils.damp(beamScaleRef.current, targetScale, 5, delta)

    if (beamGroupRef.current) {
      // Keep the top (narrow point) of the cones at the UFO: the cone's
      // origin is its geometric center, so offset down by half the scaled
      // height. Both shells live in this group.
      beamGroupRef.current.scale.y = beamScaleRef.current
      beamGroupRef.current.position.set(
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

    if (motesRef.current) {
      if (beamScaleRef.current > 0.1) {
        const positionAttr = motesRef.current.geometry.attributes.position
        const arr = positionAttr.array
        const { angles, baseRadii, riseSpeeds, spinSpeeds } = motes

        for (let i = 0; i < MOTE_COUNT; i++) {
          // Slow rise with a lazy spiral, drawn inward toward the beam as
          // they climb (the tractor pull gathering them up)
          arr[i * 3 + 1] += riseSpeeds[i] * frames
          angles[i] += spinSpeeds[i] * 0.02 * frames
          const h = (arr[i * 3 + 1] + BEAM_HEIGHT / 2) / BEAM_HEIGHT
          const radius = baseRadii[i] * (1 - 0.35 * h)
          arr[i * 3] = Math.cos(angles[i]) * radius
          arr[i * 3 + 2] = Math.sin(angles[i]) * radius

          // Recycle at the saucer back to the mouth (the shader's height
          // fade hides both ends, so recycling never pops)
          if (arr[i * 3 + 1] > BEAM_HEIGHT / 2) {
            arr[i * 3 + 1] = -BEAM_HEIGHT / 2
            angles[i] = Math.random() * Math.PI * 2
            baseRadii[i] = 2.0 + Math.random() * 1.4
          }
        }

        positionAttr.needsUpdate = true
      }

      // Match beam position and extension
      motesRef.current.position.set(
        ufoPos.x,
        ufoPos.y - (BEAM_HEIGHT / 2) * beamScaleRef.current,
        ufoPos.z
      )
      motesRef.current.scale.y = beamScaleRef.current
    }

    if (glowRef.current) {
      glowRef.current.material.uniforms.uTime.value = time
      glowRef.current.material.uniforms.uIntensity.value = intensityRef.current
    }
  })

  return (
    <group>
      {/* Beam shells: soft outer halo + hot inner core */}
      <group ref={beamGroupRef}>
        <mesh geometry={beamGeometries.outer} material={beamMaterials.outer} />
        <mesh geometry={beamGeometries.inner} material={beamMaterials.inner} />
      </group>

      {/* Particle system inside the beam */}
      <points ref={particlesRef} geometry={particles.geometry} material={particlesMaterial} />

      {/* Light motes lifting up around the outside of the beam */}
      <points ref={motesRef} geometry={motes.geometry} material={motesMaterial} />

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
