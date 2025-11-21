import React from 'react'

/**
 * LinkedIn icon with Windows 95 aesthetic
 * Features classic beveled borders and retro color scheme
 */
function LinkedIn95Icon({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Outer beveled border - Windows 95 style */}
      <rect
        x="0"
        y="0"
        width="32"
        height="32"
        fill="#0077B5"
      />

      {/* Top-left highlight (3D effect) */}
      <path
        d="M 0 0 L 32 0 L 30 2 L 2 2 L 2 30 L 0 32 Z"
        fill="#0099DD"
      />

      {/* Bottom-right shadow (3D effect) */}
      <path
        d="M 32 32 L 0 32 L 2 30 L 30 30 L 30 2 L 32 0 Z"
        fill="#005580"
      />

      {/* Inner content area */}
      <rect
        x="3"
        y="3"
        width="26"
        height="26"
        fill="#0077B5"
      />

      {/* LinkedIn "in" logo - simplified Windows 95 style */}
      {/* Letter 'i' */}
      <rect
        x="8"
        y="10"
        width="3"
        height="3"
        fill="white"
        rx="1.5"
      />
      <rect
        x="8"
        y="15"
        width="3"
        height="9"
        fill="white"
      />

      {/* Letter 'n' */}
      <rect
        x="14"
        y="15"
        width="3"
        height="9"
        fill="white"
      />
      <rect
        x="17"
        y="15"
        width="4"
        height="3"
        fill="white"
      />
      <rect
        x="21"
        y="15"
        width="3"
        height="9"
        fill="white"
      />
    </svg>
  )
}

export default LinkedIn95Icon
