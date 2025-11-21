/**
 * Stylized CRT Monitor Logo
 * A retro computer monitor icon with classic 90s color scheme
 */

function CRTLogo({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Monitor body/casing */}
      <rect
        x="10"
        y="15"
        width="80"
        height="60"
        rx="4"
        fill="#c0c0c0"
        stroke="#808080"
        strokeWidth="2"
      />

      {/* Screen bezel (dark inset) */}
      <rect
        x="15"
        y="20"
        width="70"
        height="50"
        rx="2"
        fill="#404040"
      />

      {/* CRT screen with scanline effect */}
      <rect
        x="18"
        y="23"
        width="64"
        height="44"
        rx="1"
        fill="url(#screenGradient)"
      />

      {/* Screen content - colorful grid pattern */}
      <g opacity="0.9">
        {/* Top left - Red */}
        <rect x="22" y="27" width="28" height="18" fill="#ff3366" opacity="0.8" />

        {/* Top right - Green */}
        <rect x="52" y="27" width="26" height="18" fill="#00ff88" opacity="0.8" />

        {/* Bottom left - Blue */}
        <rect x="22" y="47" width="28" height="16" fill="#3366ff" opacity="0.8" />

        {/* Bottom right - Yellow */}
        <rect x="52" y="47" width="26" height="16" fill="#ffcc00" opacity="0.8" />
      </g>

      {/* Screen highlight/glare */}
      <ellipse
        cx="35"
        cy="35"
        rx="15"
        ry="10"
        fill="white"
        opacity="0.15"
      />

      {/* Monitor stand base */}
      <rect
        x="42"
        y="75"
        width="16"
        height="4"
        rx="1"
        fill="#808080"
      />

      {/* Monitor stand neck */}
      <rect
        x="46"
        y="70"
        width="8"
        height="8"
        rx="1"
        fill="#a0a0a0"
      />

      {/* Power indicator LED */}
      <circle
        cx="82"
        cy="72"
        r="2"
        fill="#00ff00"
      />

      {/* Scanlines effect overlay */}
      <defs>
        <linearGradient id="screenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1a1a1a" />
          <stop offset="50%" stopColor="#0d0d0d" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>

        <pattern id="scanlines" x="0" y="0" width="1" height="4" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1" height="2" fill="black" opacity="0.3" />
        </pattern>
      </defs>

      {/* Apply scanlines */}
      <rect
        x="18"
        y="23"
        width="64"
        height="44"
        rx="1"
        fill="url(#scanlines)"
        opacity="0.5"
      />
    </svg>
  )
}

export default CRTLogo
