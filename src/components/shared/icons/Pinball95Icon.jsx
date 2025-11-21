import React from 'react'

/**
 * Pinball icon with Windows 95 aesthetic
 * Recreates the shiny silver pinball from 3D Pinball Space Cadet
 */
function Pinball95Icon({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Shiny silver pinball ball - larger, no background */}
      {/* Main ball - gradient effect with multiple circles */}
      <circle
        cx="16"
        cy="16"
        r="14"
        fill="#C0C0C0"
      />

      {/* Darker shadow side */}
      <path
        d="M 16 2 A 14 14 0 0 1 30 16 A 14 14 0 0 1 16 30 Q 16 16 16 2"
        fill="#808080"
      />

      {/* Bright highlight (top-left) */}
      <ellipse
        cx="11"
        cy="11"
        rx="6"
        ry="7"
        fill="#FFFFFF"
        opacity="0.7"
      />

      {/* Secondary highlight */}
      <ellipse
        cx="9"
        cy="9"
        rx="3"
        ry="3.5"
        fill="#FFFFFF"
      />

      {/* Shadow edge */}
      <path
        d="M 22 22 Q 25 20 27 16"
        stroke="#404040"
        strokeWidth="1.5"
        fill="none"
      />

      {/* Outer rim shadow */}
      <circle
        cx="16"
        cy="16"
        r="14"
        fill="none"
        stroke="#606060"
        strokeWidth="0.5"
      />
    </svg>
  )
}

export default Pinball95Icon
