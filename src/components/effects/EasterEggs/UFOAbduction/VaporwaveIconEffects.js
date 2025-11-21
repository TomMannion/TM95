/**
 * Vaporwave Icon Effects
 *
 * Styled component mixins for vaporwave abduction effects
 * Applied to desktop icons during UFO abduction easter egg
 */

import { css } from 'styled-components'

/**
 * Vaporwave dissolve animation - icon fades out with chromatic aberration
 */
export const vaporwaveDissolveAnimation = css`
  @keyframes vaporwaveDissolve {
    0% {
      transform: translate(0, 0) scale(1);
      filter: blur(0px) hue-rotate(0deg) brightness(1);
      opacity: 1;
    }
    20% {
      transform: translate(0, -2px) scale(1.05);
      filter: blur(1px) hue-rotate(90deg) brightness(1.2);
      opacity: 1;
    }
    40% {
      transform: translate(0, -4px) scale(1.08);
      filter: blur(2px) hue-rotate(180deg) brightness(1.5);
      opacity: 0.8;
    }
    60% {
      transform: translate(0, -6px) scale(1.1);
      filter: blur(4px) hue-rotate(270deg) brightness(2);
      opacity: 0.6;
    }
    80% {
      transform: translate(0, -8px) scale(1.15);
      filter: blur(6px) hue-rotate(360deg) brightness(2.5);
      opacity: 0.3;
    }
    100% {
      transform: translate(0, -10px) scale(1.2);
      filter: blur(8px) hue-rotate(0deg) brightness(3);
      opacity: 0;
    }
  }
`

/**
 * Vaporwave fade-in animation - icon returns after abduction
 */
export const vaporwaveFadeInAnimation = css`
  @keyframes vaporwaveFadeIn {
    0% {
      transform: scale(0.8);
      filter: blur(4px) brightness(3);
      opacity: 0;
    }
    50% {
      transform: scale(1.05);
      filter: blur(1px) brightness(1.5);
      opacity: 0.7;
    }
    100% {
      transform: scale(1);
      filter: blur(0px) brightness(1);
      opacity: 1;
    }
  }
`

/**
 * CSS mixin for applying vaporwave dissolve effect
 * Apply to elements being abducted by UFO
 */
export const vaporwaveDissolveEffect = css`
  animation: vaporwaveDissolve 2s ease-in-out forwards;
  filter: blur(0px);
`

/**
 * CSS mixin for applying vaporwave fade-in effect
 * Apply to elements returning after abduction
 */
export const vaporwaveFadeInEffect = css`
  animation: vaporwaveFadeIn 1s ease-out forwards;
`
