/**
 * Vaporwave Shader
 *
 * Applies vaporwave glitch effect to CRT monitor materials
 * Features:
 * - RGB chromatic aberration
 * - Wavy mesh distortion
 * - Textured static noise
 * - Vibrant cyan/magenta color grading
 * - Opacity control
 */

/**
 * Apply vaporwave shader effect to a material
 * @param {THREE.Material} material - Material to modify
 * @param {Object} uniforms - Shader uniforms
 * @param {Object} uniforms.uTime - Time uniform for animation
 * @param {Object} uniforms.uGlitchIntensity - Glitch intensity (0-1)
 * @param {Object} uniforms.uOpacity - Opacity (0-1)
 */
export function applyVaporwaveShader(material, uniforms) {
  // Inject shader code using onBeforeCompile
  material.onBeforeCompile = (shader) => {
    // Add uniforms to shader
    shader.uniforms.uTime = uniforms.uTime
    shader.uniforms.uGlitchIntensity = uniforms.uGlitchIntensity
    shader.uniforms.uOpacity = uniforms.uOpacity

    // Add custom uniforms to vertex shader
    shader.vertexShader = `
      uniform float uTime;
      uniform float uGlitchIntensity;
      ${shader.vertexShader}
    `

    // Add custom uniforms to fragment shader
    shader.fragmentShader = `
      uniform float uTime;
      uniform float uGlitchIntensity;
      uniform float uOpacity;
      ${shader.fragmentShader}
    `

    // Add vertex displacement for wavy mesh distortion
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>

      // Apply wavy distortion to vertex positions
      if (uGlitchIntensity > 0.0) {
        // Multiple wave frequencies for very subtle glitchy distortion
        float wave1 = sin(position.y * 12.0 + uTime * 6.0) * uGlitchIntensity * 0.03;
        float wave2 = cos(position.x * 15.0 - uTime * 7.0) * uGlitchIntensity * 0.025;
        float wave3 = sin((position.x + position.y) * 18.0 + uTime * 8.0) * uGlitchIntensity * 0.02;
        float wave4 = cos(position.z * 20.0 + uTime * 9.0) * uGlitchIntensity * 0.015;

        // Apply very subtle waves for glitchy edge distortion
        transformed.x += wave1 + wave3;
        transformed.y += wave2 + wave4;
        transformed.z += (wave1 + wave2) * 0.15;
      }
      `
    )

    // Add vaporwave glitch functions before main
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
      `
    )

    // Add vaporwave RGB chromatic aberration with wavy distortion
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>

      if (uGlitchIntensity > 0.0) {
        // Get world position
        vec3 worldPos = (vec4(vViewPosition, 1.0)).xyz;

        // Apply wavy distortion
        vec3 distortedPos = applyWavyDistortion(worldPos, uGlitchIntensity, uTime);

        // Sample noise for base static (not used directly, but kept for reference)
        float noise = texturedStatic(distortedPos, uTime);

        // Create RGB chromatic aberration by shifting each channel with textured static
        // Red channel - shift left/up
        vec3 redPos = worldPos;
        redPos.x -= uGlitchIntensity * 0.3;
        redPos.y += uGlitchIntensity * 0.2;
        float redNoise = texturedStatic(redPos, uTime);

        // Green channel - minimal shift
        vec3 greenPos = worldPos;
        greenPos.x += uGlitchIntensity * 0.05;
        float greenNoise = texturedStatic(greenPos, uTime);

        // Blue channel - shift right/down
        vec3 bluePos = worldPos;
        bluePos.x += uGlitchIntensity * 0.3;
        bluePos.y -= uGlitchIntensity * 0.2;
        float blueNoise = texturedStatic(bluePos, uTime);

        // Mix original color with separated RGB channels for vaporwave effect
        vec3 glitchColor = vec3(
          mix(diffuseColor.r, redNoise, uGlitchIntensity * 0.8),
          mix(diffuseColor.g, greenNoise, uGlitchIntensity * 0.7),
          mix(diffuseColor.b, blueNoise, uGlitchIntensity * 0.9)
        );

        // Add vibrant vaporwave color tint (bright cyan/magenta)
        // Classic vaporwave cyan: rgb(0, 255, 255) / Magenta: rgb(255, 0, 255)
        float colorShift = uGlitchIntensity * uGlitchIntensity; // Quadratic for more punch

        // Bright cyan/magenta gradient
        glitchColor.r += colorShift * 0.9; // Strong magenta
        glitchColor.g += colorShift * 0.4; // Medium for purple-cyan blend
        glitchColor.b += colorShift * 1.2; // Very strong cyan/blue

        // Boost overall brightness for vibrant effect
        glitchColor = mix(glitchColor, glitchColor * 1.5, uGlitchIntensity * 0.6);

        diffuseColor.rgb = glitchColor;
      }
      `
    )

    // Inject opacity override
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #include <opaque_fragment>
      gl_FragColor.a *= uOpacity;
      `
    )

    // Mark material as needing update
    material.needsUpdate = true
  }
}
