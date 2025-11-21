/**
 * Falling Monitors Configuration
 *
 * Central configuration for the 3D falling monitors scene
 */

export const MAX_MONITORS = 100 // Maximum number of monitors at once

export const SPAWN_INTERVAL = {
  MIN: 800, // 0.8 seconds in milliseconds
  MAX: 2500, // 2.5 seconds in milliseconds
}

export const INITIAL_SPAWN_COUNT = 3 // Start with a few monitors immediately

export const PHYSICS = {
  GRAVITY: -9.81,
  RESTITUTION: 0.3, // Bounciness
  FRICTION: 0.8,
  MASS: 1,
}

export const CAMERA = {
  POSITION: [0, 5, 15],
  FOV: 50,
}

export const LIGHTING = {
  AMBIENT_INTENSITY: 0.5,
  DIRECTIONAL_POSITION: [10, 10, 5],
  DIRECTIONAL_INTENSITY: 0.8,
}

export const INTERACTION = {
  DRAG_FORCE_MULTIPLIER: 0.2, // How much force to apply while dragging
  THROW_FORCE_MULTIPLIER: 8, // How much force to apply when throwing
  DRAG_DAMPING: 0.95, // Reduce velocity while dragging
}

// Export all as single object for convenience
export const FALLING_MONITORS_CONFIG = {
  MAX_MONITORS,
  SPAWN_INTERVAL,
  INITIAL_SPAWN_COUNT,
  PHYSICS,
  CAMERA,
  LIGHTING,
  INTERACTION
}
