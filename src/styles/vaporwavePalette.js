/**
 * Shared vaporwave palette for the 3D effects
 *
 * One source of truth for the neon accents used across the falling-monitor
 * screen glow, UFO tractor beam, impact glow, and fabric-shutdown backing,
 * so the three effects read as a single aesthetic.
 */

export const VAPORWAVE = {
  CYAN: '#00ffff',
  MAGENTA: '#ff71ce',
  PURPLE: '#b967ff',
  INDIGO: '#1a0b3d',
  BEAM_CYAN: '#00ddff',
  // Muted purple for the fabric-shutdown cloth's reverse side
  FABRIC_BACKING: '#4a2c6b'
}

// Screen-glow candidates for CRT monitor phosphor tints - authentic CRT
// phosphors: P1 green, P3 amber, and the blue-white of a lit mono tube
export const SCREEN_GLOW_COLORS = ['#3aff6b', '#ffb03a', '#cfe4ff']
