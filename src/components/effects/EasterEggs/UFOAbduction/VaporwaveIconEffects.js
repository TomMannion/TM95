/**
 * Vaporwave Icon Effects
 *
 * Styled component mixins for vaporwave abduction effects
 * Applied to desktop icons during UFO abduction easter egg
 */

import { css } from 'styled-components'

/**
 * Vaporwave dissolve animation - the icon is visibly sucked up the tractor
 * beam: it travels well toward the saucer with a slight wobble, shrinking
 * and brightening as it goes, instead of dissolving in place
 */
export const vaporwaveDissolveAnimation = css`
  @keyframes vaporwaveDissolve {
    0% {
      transform: translate(0, 0) scale(1) rotate(0deg);
      filter: blur(0px) hue-rotate(0deg) brightness(1);
      opacity: 1;
    }
    20% {
      transform: translate(2px, -14px) scale(0.97) rotate(3deg);
      filter: blur(0.5px) hue-rotate(90deg) brightness(1.3);
      opacity: 1;
    }
    40% {
      transform: translate(-2px, -42px) scale(0.9) rotate(-5deg);
      filter: blur(1px) hue-rotate(180deg) brightness(1.6);
      opacity: 0.9;
    }
    60% {
      transform: translate(2px, -82px) scale(0.78) rotate(6deg);
      filter: blur(2px) hue-rotate(270deg) brightness(2);
      opacity: 0.7;
    }
    80% {
      transform: translate(-1px, -125px) scale(0.62) rotate(-6deg);
      filter: blur(4px) hue-rotate(360deg) brightness(2.5);
      opacity: 0.4;
    }
    100% {
      transform: translate(0, -170px) scale(0.45) rotate(4deg);
      filter: blur(6px) hue-rotate(420deg) brightness(3);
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
  animation: vaporwaveDissolve 2s ease-in forwards;
  filter: blur(0px);
`

/**
 * CSS mixin for applying vaporwave fade-in effect
 * Apply to elements returning after abduction
 */
export const vaporwaveFadeInEffect = css`
  animation: vaporwaveFadeIn 1s ease-out forwards;
`
