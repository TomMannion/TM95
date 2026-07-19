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
 *   the per-instance phosphor screen (screen material only)
 * @param {Object} [options.screenVideo] - Screen-material uniforms for the
 *   3x3 tiled clip video: { tex: {value}, hasVideo: {value}, bounds: {value} }
 *   where bounds is (minX, minY, 1/sizeX, 1/sizeY) of the screen face in
 *   local space. While hasVideo is 0 the tube shows tinted static instead.
 */
export function applyInstancedVaporwaveShader(material, { timeUniform, screenGlow = 0, screenVideo }) {
  const isScreen = screenGlow > 0

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform
    if (isScreen) {
      shader.uniforms.uScreenGlow = { value: screenGlow }
      shader.uniforms.uScreenTex = screenVideo.tex
      shader.uniforms.uHasVideo = screenVideo.hasVideo
      shader.uniforms.uScreenBounds = screenVideo.bounds
    }

    // Declare per-instance attributes and varyings. Screens also carry the
    // raw local position (for sampling static in stable screen-space) and a
    // per-instance phase from gl_InstanceID so no two tubes animate in sync.
    shader.vertexShader = `
      uniform float uTime;
      attribute float aGlitchIntensity;
      attribute float aOpacity;
      varying float vGlitchIntensity;
      varying float vInstanceOpacity;
      ${isScreen ? `attribute vec3 aScreenColor;
      attribute float aScreenCell;
      varying vec3 vScreenColor;
      varying vec3 vScreenLocalPos;
      varying float vInstancePhase;
      varying float vScreenCell;` : ''}
      ${shader.vertexShader}
    `

    shader.fragmentShader = `
      uniform float uTime;
      varying float vGlitchIntensity;
      varying float vInstanceOpacity;
      ${isScreen ? `uniform float uScreenGlow;
      uniform sampler2D uScreenTex;
      uniform float uHasVideo;
      uniform vec4 uScreenBounds;
      varying vec3 vScreenColor;
      varying vec3 vScreenLocalPos;
      varying float vInstancePhase;
      varying float vScreenCell;` : ''}
      ${shader.fragmentShader}
    `

    // Forward instance data and apply wavy vertex distortion while glitching
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>

      vGlitchIntensity = aGlitchIntensity;
      vInstanceOpacity = aOpacity;
      ${isScreen ? `vScreenColor = aScreenColor;
      vScreenLocalPos = position;
      vInstancePhase = float(gl_InstanceID) * 7.31;
      vScreenCell = aScreenCell;` : ''}

      // Apply wavy distortion to vertex positions. Time is wrapped so sin()
      // precision doesn't degrade if the login screen sits open for hours.
      if (aGlitchIntensity > 0.0) {
        float waveTime = mod(uTime, 300.0);
        // Multiple wave frequencies for very subtle glitchy distortion
        float wave1 = sin(position.y * 12.0 + waveTime * 6.0) * aGlitchIntensity * 0.03;
        float wave2 = cos(position.x * 15.0 - waveTime * 7.0) * aGlitchIntensity * 0.025;
        float wave3 = sin((position.x + position.y) * 18.0 + waveTime * 8.0) * aGlitchIntensity * 0.02;
        float wave4 = cos(position.z * 20.0 + waveTime * 9.0) * aGlitchIntensity * 0.015;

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
        // Wrapped time: the hash multiplies time into large coordinates, and
        // unbounded uTime degrades sin() precision on long sessions
        float glitchTime = mod(uTime, 300.0);

        // Get world position
        vec3 worldPos = (vec4(vViewPosition, 1.0)).xyz;

        // Apply wavy distortion
        vec3 distortedPos = applyWavyDistortion(worldPos, vGlitchIntensity, glitchTime);

        // Sample noise for base static (not used directly, but kept for reference)
        float noise = texturedStatic(distortedPos, glitchTime);

        // Create RGB chromatic aberration by shifting each channel with textured static
        // Red channel - shift left/up
        vec3 redPos = worldPos;
        redPos.x -= vGlitchIntensity * 0.3;
        redPos.y += vGlitchIntensity * 0.2;
        float redNoise = texturedStatic(redPos, glitchTime);

        // Green channel - minimal shift
        vec3 greenPos = worldPos;
        greenPos.x += vGlitchIntensity * 0.05;
        float greenNoise = texturedStatic(greenPos, glitchTime);

        // Blue channel - shift right/down
        vec3 bluePos = worldPos;
        bluePos.x += vGlitchIntensity * 0.3;
        bluePos.y -= vGlitchIntensity * 0.2;
        float blueNoise = texturedStatic(bluePos, glitchTime);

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

    // Phosphor screens play a cell of the 3x3 tiled clip video with a
    // vaporwave treatment on top (chromatic fringe, magenta/cyan grade,
    // scanlines, rolling band, a whisper of static). Until the video is
    // playing - or if autoplay is blocked - the tube shows animated TV
    // snow tinted by the per-instance phosphor color. Both sit under a
    // fast, small, irregular flicker: real CRTs shimmer, they don't pulse.
    if (isScreen) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        {
          float crtFlicker = 0.96
            + 0.025 * sin(uTime * 47.0 + vInstancePhase)
            + 0.015 * sin(uTime * 91.3 + vInstancePhase * 1.7);

          // TV snow: hash grid over the tube face, re-rolled ~24x/second.
          // Time is wrapped so hash precision doesn't degrade as the login
          // screen sits open.
          float staticTime = mod(floor(uTime * 24.0), 240.0) + vInstancePhase + 1.0;
          float grain = staticNoise(vScreenLocalPos * 2.0, staticTime);

          vec3 tube;
          if (uHasVideo > 0.5) {
            // Local position -> 0..1 screen coords. The face looks down -z,
            // so x is mirrored for a viewer facing the screen.
            vec2 screenUv = clamp(
              (vScreenLocalPos.xy - uScreenBounds.xy) * uScreenBounds.zw,
              0.0, 1.0
            );
            screenUv.x = 1.0 - screenUv.x;

            // Pick this monitor's cell in the 3x3 tile (cell 0 = top-left
            // of the video; texture v = 1 is the top row). The cell UV is
            // inset slightly so linear filtering and the chromatic fringe
            // never sample a neighboring clip at the borders.
            float cellIndex = mod(vScreenCell, 9.0);
            vec2 cellOrigin = vec2(mod(cellIndex, 3.0), 2.0 - floor(cellIndex / 3.0)) / 3.0;
            vec2 insetUv = 0.008 + screenUv * 0.984;
            vec2 clipUv = cellOrigin + insetUv / 3.0;

            // Chromatic fringe: pull the red/blue taps apart horizontally
            vec2 fringe = vec2(0.0035, 0.0) / 3.0;
            vec3 clip;
            clip.r = texture2D(uScreenTex, clipUv + fringe).r;
            clip.g = texture2D(uScreenTex, clipUv).g;
            clip.b = texture2D(uScreenTex, clipUv - fringe).b;

            // Vaporwave grade: lift magenta/cyan, floor the blacks purple
            clip = clip * vec3(1.1, 0.9, 1.2) + vec3(0.04, 0.0, 0.07);

            // Scanlines + a slow rolling brightness band
            float scan = 0.82 + 0.18 * sin(screenUv.y * 260.0 + uTime * 1.5);
            float band = 0.92 + 0.08 * sin(screenUv.y * 6.0 - uTime * 2.4 + vInstancePhase);

            // A whisper of static over the picture
            clip = mix(clip, vec3(grain), 0.10);

            tube = clip * scan * band;
          } else {
            // Fallback: tinted TV snow, kept clearly lit (~45%..100%)
            tube = vScreenColor * (0.45 + 0.55 * grain);
          }

          totalEmissiveRadiance += tube * uScreenGlow * crtFlicker;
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

/**
 * Depth material for the shadow pass that mirrors the stochastic dissolve.
 *
 * Shadow maps render with a shared MeshDepthMaterial that bypasses
 * onBeforeCompile on the surface materials - without this, a dissolving
 * monitor keeps casting a fully solid shadow until it pops out of existence.
 * Assign as customDepthMaterial on every monitor InstancedMesh.
 *
 * @param {Object} timeUniform - Shared {value} time uniform
 * @returns {THREE.MeshDepthMaterial}
 */
export function createDissolveDepthMaterial(THREERef, timeUniform) {
  const material = new THREERef.MeshDepthMaterial({
    depthPacking: THREERef.RGBADepthPacking
  })

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform

    shader.vertexShader = `
      attribute float aOpacity;
      varying float vInstanceOpacity;
      ${shader.vertexShader}
    `.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vInstanceOpacity = aOpacity;
      `
    )

    shader.fragmentShader = `
      uniform float uTime;
      varying float vInstanceOpacity;
      ${shader.fragmentShader}
    `.replace(
      'void main() {',
      `
      float dissolveHash(vec2 co) {
        return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        if (vInstanceOpacity < 1.0) {
          float dissolve = dissolveHash(floor(gl_FragCoord.xy) + floor(uTime * 60.0) * vec2(31.0, 17.0));
          if (dissolve > vInstanceOpacity) discard;
        }
      `
    )

    material.needsUpdate = true
  }

  material.customProgramCacheKey = () => 'crt-dissolve-depth'
  return material
}
