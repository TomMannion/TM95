/**
 * Vaporwave Shader (instanced)
 *
 * Applies the vaporwave glitch effect to the shared CRT monitor materials,
 * driven per instance by InstancedBufferAttributes instead of per-material
 * uniforms, so 100 monitors render from 4 materials / 4 draw calls.
 *
 * Features:
 * - RGB chromatic aberration
 * - Wavy mesh distortion
 * - Textured static noise
 * - Vibrant cyan/magenta color grading
 * - Stochastic dissolve fade (opaque pass - no transparency sorting)
 * - Optional phosphor screen glow from a per-instance color
 *
 * Per-instance attributes (attached to each primitive's geometry):
 * - aGlitchIntensity (float) - 0..1 despawn glitch amount
 * - aOpacity (float) - 1..0 despawn dissolve amount
 * - aScreenColor (vec3) - phosphor glow color (screen material only)
 */

/**
 * Apply the instanced vaporwave shader effect to a material
 * @param {THREE.Material} material - Material to modify (shared by all instances)
 * @param {Object} options
 * @param {Object} options.timeUniform - Shared {value} time uniform
 * @param {number} options.screenGlow - Emissive glow intensity; > 0 enables
 *   the per-instance phosphor glow (screen material only)
 */
export function applyInstancedVaporwaveShader(material, { timeUniform, screenGlow = 0 }) {
  const isScreen = screenGlow > 0

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform
    if (isScreen) {
      shader.uniforms.uScreenGlow = { value: screenGlow }
    }

    // Declare per-instance attributes and varyings
    shader.vertexShader = `
      uniform float uTime;
      attribute float aGlitchIntensity;
      attribute float aOpacity;
      varying float vGlitchIntensity;
      varying float vInstanceOpacity;
      ${isScreen ? 'attribute vec3 aScreenColor;\n      varying vec3 vScreenColor;' : ''}
      ${shader.vertexShader}
    `

    shader.fragmentShader = `
      uniform float uTime;
      varying float vGlitchIntensity;
      varying float vInstanceOpacity;
      ${isScreen ? 'uniform float uScreenGlow;\n      varying vec3 vScreenColor;' : ''}
      ${shader.fragmentShader}
    `

    // Forward instance data and apply wavy vertex distortion while glitching
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>

      vGlitchIntensity = aGlitchIntensity;
      vInstanceOpacity = aOpacity;
      ${isScreen ? 'vScreenColor = aScreenColor;' : ''}

      // Apply wavy distortion to vertex positions
      if (aGlitchIntensity > 0.0) {
        // Multiple wave frequencies for very subtle glitchy distortion
        float wave1 = sin(position.y * 12.0 + uTime * 6.0) * aGlitchIntensity * 0.03;
        float wave2 = cos(position.x * 15.0 - uTime * 7.0) * aGlitchIntensity * 0.025;
        float wave3 = sin((position.x + position.y) * 18.0 + uTime * 8.0) * aGlitchIntensity * 0.02;
        float wave4 = cos(position.z * 20.0 + uTime * 9.0) * aGlitchIntensity * 0.015;

        // Apply very subtle waves for glitchy edge distortion
        transformed.x += wave1 + wave3;
        transformed.y += wave2 + wave4;
        transformed.z += (wave1 + wave2) * 0.15;
      }
      `
    )

    // Add vaporwave glitch functions before main, and open main with the
    // stochastic dissolve: an animated screen-door discard lets a despawning
    // instance fade into static while the material stays in the opaque pass
    // (correct depth, no transparency sorting for 100 monitors)
    shader.fragmentShader = shader.fragmentShader.replace(
      'void main() {',
      `
      float hash(vec2 co) {
        return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
      }

      float staticNoise(vec3 pos, float time) {
        vec2 noiseCoord = pos.xy * 10.0;
        float xs = floor(noiseCoord.x * 100.0);
        float ys = floor(noiseCoord.y * 100.0);
        return hash(vec2(xs * time, ys * time));
      }

      // Textured static with wavy patterns
      float texturedStatic(vec3 pos, float time) {
        // Base static noise
        float baseNoise = staticNoise(pos, time);

        // Add wave-based texture layers
        float wave1 = sin(pos.y * 15.0 + time * 4.0) * 0.5 + 0.5;
        float wave2 = cos(pos.x * 12.0 - time * 3.5) * 0.5 + 0.5;
        float wave3 = sin((pos.x + pos.y) * 8.0 + time * 5.0) * 0.5 + 0.5;

        // Combine waves for textured pattern
        float wavePattern = (wave1 * 0.4 + wave2 * 0.3 + wave3 * 0.3);

        // Mix base noise with wave pattern for textured static
        return mix(baseNoise, baseNoise * wavePattern, 0.6);
      }

      // Wavy displacement for vaporwave effect
      vec3 applyWavyDistortion(vec3 pos, float intensity, float time) {
        float wave1 = sin(pos.y * 3.0 + time * 2.0) * 0.15;
        float wave2 = cos(pos.x * 2.5 - time * 1.5) * 0.1;
        float wave3 = sin((pos.x + pos.y) * 4.0 + time * 3.0) * 0.08;

        vec3 displaced = pos;
        displaced.x += (wave1 + wave3) * intensity;
        displaced.y += (wave2 + wave3) * intensity;
        return displaced;
      }

      void main() {
        if (vInstanceOpacity < 1.0) {
          float dissolve = hash(floor(gl_FragCoord.xy) + floor(uTime * 60.0) * vec2(31.0, 17.0));
          if (dissolve > vInstanceOpacity) discard;
        }
      `
    )

    // Add vaporwave RGB chromatic aberration with wavy distortion
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>

      if (vGlitchIntensity > 0.0) {
        // Get world position
        vec3 worldPos = (vec4(vViewPosition, 1.0)).xyz;

        // Apply wavy distortion
        vec3 distortedPos = applyWavyDistortion(worldPos, vGlitchIntensity, uTime);

        // Sample noise for base static (not used directly, but kept for reference)
        float noise = texturedStatic(distortedPos, uTime);

        // Create RGB chromatic aberration by shifting each channel with textured static
        // Red channel - shift left/up
        vec3 redPos = worldPos;
        redPos.x -= vGlitchIntensity * 0.3;
        redPos.y += vGlitchIntensity * 0.2;
        float redNoise = texturedStatic(redPos, uTime);

        // Green channel - minimal shift
        vec3 greenPos = worldPos;
        greenPos.x += vGlitchIntensity * 0.05;
        float greenNoise = texturedStatic(greenPos, uTime);

        // Blue channel - shift right/down
        vec3 bluePos = worldPos;
        bluePos.x += vGlitchIntensity * 0.3;
        bluePos.y -= vGlitchIntensity * 0.2;
        float blueNoise = texturedStatic(bluePos, uTime);

        // Mix original color with separated RGB channels for vaporwave effect
        vec3 glitchColor = vec3(
          mix(diffuseColor.r, redNoise, vGlitchIntensity * 0.8),
          mix(diffuseColor.g, greenNoise, vGlitchIntensity * 0.7),
          mix(diffuseColor.b, blueNoise, vGlitchIntensity * 0.9)
        );

        // Add vibrant vaporwave color tint (bright cyan/magenta)
        // Classic vaporwave cyan: rgb(0, 255, 255) / Magenta: rgb(255, 0, 255)
        float colorShift = vGlitchIntensity * vGlitchIntensity; // Quadratic for more punch

        // Bright cyan/magenta gradient
        glitchColor.r += colorShift * 0.9; // Strong magenta
        glitchColor.g += colorShift * 0.4; // Medium for purple-cyan blend
        glitchColor.b += colorShift * 1.2; // Very strong cyan/blue

        // Boost overall brightness for vibrant effect
        glitchColor = mix(glitchColor, glitchColor * 1.5, vGlitchIntensity * 0.6);

        diffuseColor.rgb = glitchColor;
      }
      `
    )

    // Phosphor glow: per-instance emissive with a CRT shimmer. Real tubes
    // don't pulse on/off - they have a fast, small, irregular flicker, so
    // two incommensurate high frequencies at low amplitude are summed, with
    // the phase varied per screen color so monitors don't flicker in sync.
    // Intensity stays > 1 so the bloom pass picks the screens out.
    if (isScreen) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        {
          float flickerPhase = vScreenColor.b * 37.0 + vScreenColor.r * 21.0;
          float crtFlicker = 0.96
            + 0.025 * sin(uTime * 47.0 + flickerPhase)
            + 0.015 * sin(uTime * 91.3 + flickerPhase * 1.7);
          totalEmissiveRadiance += vScreenColor * uScreenGlow * crtFlicker;
        }
        `
      )
    }

    // Mark material as needing update
    material.needsUpdate = true
  }

  // The screen and body variants generate different GLSL from the same
  // onBeforeCompile source, so they must not share a program cache entry
  material.customProgramCacheKey = () => (isScreen ? 'crt-vaporwave-screen' : 'crt-vaporwave-body')
}
