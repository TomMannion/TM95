/**
 * Window Constraints Utility
 *
 * Utilities for constraining window positions to keep them visible on screen
 */

/**
 * Constrain window position to keep title bar visible
 * @param {Object} position - The desired window position {x, y}
 * @param {Object} windowSize - The window size {width, height}
 * @returns {Object} - Constrained position {x, y}
 */
export function constrainWindowPosition(position, windowSize) {
  const titleBarHeight = 30 // Approximate title bar height
  const minVisibleWidth = 100 // Minimum width of title bar that must remain visible
  const minVisibleHeight = titleBarHeight // Title bar must be visible

  // Get viewport dimensions (account for taskbar)
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight - 50 // Subtract taskbar height

  // Constrain position
  const constrainedX = Math.max(
    minVisibleWidth - windowSize.width, // Allow window to be mostly off-screen to the left
    Math.min(position.x, viewportWidth - minVisibleWidth) // But keep some visible on the right
  )

  const constrainedY = Math.max(
    0, // Never allow title bar above top edge
    Math.min(position.y, viewportHeight - minVisibleHeight) // Keep title bar visible at bottom
  )

  return { x: constrainedX, y: constrainedY }
}
