import React from 'react'

/**
 * Cantonese Workbook icon with a Windows 95 aesthetic.
 * A wireframe globe with the site's 粵 glyph, in the copper brand colour,
 * sitting on top of it — echoing the cantoneseworkbook.com logo (copper 粵 on black).
 */
function CantoneseWorkbook95Icon({ size = 32 }) {
  const copper = '#c98c60' // site brand copper (the 粵 glyph)
  const copperDim = '#8a5c3a' // muted copper for the globe wireframe
  const black = '#0d0d0d'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Beveled black tile (matches the GitHub/LinkedIn desktop icons) */}
      <rect x="0" y="0" width="32" height="32" fill={black} />
      <path d="M 0 0 L 32 0 L 30 2 L 2 2 L 2 30 L 0 32 Z" fill="#333333" />
      <path d="M 32 32 L 0 32 L 2 30 L 30 30 L 30 2 L 32 0 Z" fill="#000000" />
      <rect x="3" y="3" width="26" height="26" fill={black} />

      {/* Wireframe globe */}
      <g stroke={copperDim} strokeWidth="1" fill="none">
        <circle cx="16" cy="16" r="11" />
        <ellipse cx="16" cy="16" rx="11" ry="4" />
        <ellipse cx="16" cy="16" rx="4" ry="11" />
        <line x1="5" y1="16" x2="27" y2="16" />
      </g>

      {/* Site glyph 粵 in the brand copper, on top of the globe */}
      <text
        x="16"
        y="16.5"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="'Songti SC','Noto Serif CJK SC','SimSun','STSong',serif"
        fontSize="17"
        fontWeight="700"
        fill={copper}
        stroke={black}
        strokeWidth="2"
        paintOrder="stroke"
      >
        粵
      </text>
    </svg>
  )
}

export default CantoneseWorkbook95Icon
