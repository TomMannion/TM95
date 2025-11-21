import React from 'react'

/**
 * GitHub icon with Windows 95 aesthetic
 * Features classic beveled borders and retro color scheme
 */
function GitHub95Icon({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Outer background - dark gray for GitHub */}
      <rect
        x="0"
        y="0"
        width="32"
        height="32"
        fill="#24292e"
      />

      {/* Top-left highlight (3D effect) */}
      <path
        d="M 0 0 L 32 0 L 30 2 L 2 2 L 2 30 L 0 32 Z"
        fill="#404448"
      />

      {/* Bottom-right shadow (3D effect) */}
      <path
        d="M 32 32 L 0 32 L 2 30 L 30 30 L 30 2 L 32 0 Z"
        fill="#18191c"
      />

      {/* Inner content area */}
      <rect
        x="3"
        y="3"
        width="26"
        height="26"
        fill="#24292e"
      />

      {/* "Gh" text - Windows 95 pixel style */}
      {/* Letter 'G' */}
      <rect x="7" y="11" width="8" height="2" fill="white" />
      <rect x="7" y="11" width="2" height="10" fill="white" />
      <rect x="7" y="19" width="8" height="2" fill="white" />
      <rect x="13" y="16" width="2" height="5" fill="white" />
      <rect x="11" y="16" width="4" height="2" fill="white" />

      {/* Letter 'h' */}
      <rect x="17" y="10" width="2" height="11" fill="white" />
      <rect x="19" y="14" width="4" height="2" fill="white" />
      <rect x="23" y="14" width="2" height="7" fill="white" />
    </svg>
  )
}

export default GitHub95Icon
