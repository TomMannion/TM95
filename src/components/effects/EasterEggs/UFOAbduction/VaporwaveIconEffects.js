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
 * and brightening as it goes, instead of dissolving in place.
 *
 * IMPORTANT: keyframes are dense (every 10%) and the animation runs with
 * `linear` timing - a CSS easing function applies PER KEYFRAME SEGMENT,
 * not across the whole animation, so easing here would restart at every
 * keyframe and the icon would visibly stall at each wobble. Acceleration
 * is instead baked into the y positions (quadratic rise) and the wobble
 * follows a sine so direction changes are part of the curve. Every
 * animated property starts at its resting value at 0% (translate 0,
 * rotate 0, scale 1) so the icon doesn't visibly snap when the
 * animation kicks in.
 */
export const vaporwaveDissolveAnimation = css`
  @keyframes vaporwaveDissolve {
    0% {
      transform: translate(0, 0) scale(1) rotate(0deg);
      filter: blur(0px) hue-rotate(0deg) brightness(1);
      opacity: 1;
    }
    10% {
      transform: translate(1.8px, -2px) scale(0.995) rotate(2.4deg);
      filter: blur(0.1px) hue-rotate(42deg) brightness(1.02);
      opacity: 1;
    }
    20% {
      transform: translate(2.5px, -7px) scale(0.978) rotate(3.8deg);
      filter: blur(0.2px) hue-rotate(84deg) brightness(1.08);
      opacity: 1;
    }
    30% {
      transform: translate(1.8px, -15px) scale(0.951) rotate(3.8deg);
      filter: blur(0.5px) hue-rotate(126deg) brightness(1.18);
      opacity: 0.95;
    }
    40% {
      transform: translate(0, -27px) scale(0.912) rotate(2.4deg);
      filter: blur(1px) hue-rotate(168deg) brightness(1.32);
      opacity: 0.88;
    }
    50% {
      transform: translate(-1.8px, -43px) scale(0.863) rotate(0deg);
      filter: blur(1.5px) hue-rotate(210deg) brightness(1.5);
      opacity: 0.78;
    }
    60% {
      transform: translate(-2.5px, -61px) scale(0.802) rotate(-2.4deg);
      filter: blur(2.2px) hue-rotate(252deg) brightness(1.72);
      opacity: 0.66;
    }
    70% {
      transform: translate(-1.8px, -83px) scale(0.73) rotate(-3.8deg);
      filter: blur(2.9px) hue-rotate(294deg) brightness(1.98);
      opacity: 0.52;
    }
    80% {
      transform: translate(0, -109px) scale(0.648) rotate(-3.8deg);
      filter: blur(3.8px) hue-rotate(336deg) brightness(2.28);
      opacity: 0.36;
    }
    90% {
      transform: translate(1.8px, -138px) scale(0.555) rotate(-2.4deg);
      filter: blur(4.9px) hue-rotate(378deg) brightness(2.62);
      opacity: 0.19;
    }
    100% {
      transform: translate(2.5px, -170px) scale(0.45) rotate(0deg);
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
  /* linear on purpose - see the keyframes comment; acceleration is baked in */
  animation: vaporwaveDissolve 2s linear forwards;
  filter: blur(0px);
`

/**
 * CSS mixin for applying vaporwave fade-in effect
 * Apply to elements returning after abduction
 */
export const vaporwaveFadeInEffect = css`
  animation: vaporwaveFadeIn 1s ease-out forwards;
`
