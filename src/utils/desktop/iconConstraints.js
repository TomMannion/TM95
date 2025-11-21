/**
 * iconConstraints.js
 *
 * Utilities for constraining desktop icon positions to viewport bounds.
 * Ensures icons always remain fully visible within the desktop area.
 */

/**
 * Calculate available space for icon positioning
 * @param {Object} theme - Theme object with sizes
 * @param {number} viewportWidth - Current viewport width
 * @param {number} viewportHeight - Current viewport height
 * @returns {Object} { maxX, maxY, iconSpacing } - Maximum positions and icon dimensions
 */
export function calculateIconConstraints(theme, viewportWidth, viewportHeight) {
  const desktopPadding = theme?.spacing?.desktop || 4
  const taskbarHeight = theme?.sizes?.taskbarHeight || 32
  const iconSpacing = theme?.sizes?.iconSpacing || 75

  // Calculate available space accounting for padding and taskbar
  const availableWidth = viewportWidth - (desktopPadding * 2)
  const availableHeight = viewportHeight - taskbarHeight - (desktopPadding * 2)

  // Maximum positions where icons can be placed (keeping them fully visible)
  const maxX = Math.max(0, availableWidth - iconSpacing)
  const maxY = Math.max(0, availableHeight - iconSpacing)

  return {
    maxX,
    maxY,
    iconSpacing,
    desktopPadding
  }
}

/**
 * Constrain a single icon position to stay fully within viewport
 * @param {Object} position - Icon position { x, y }
 * @param {Object} constraints - Constraints from calculateIconConstraints
 * @returns {Object} Constrained position { x, y }
 */
export function constrainIconPosition(position, constraints) {
  const { maxX, maxY } = constraints

  return {
    x: Math.max(0, Math.min(position.x, maxX)),
    y: Math.max(0, Math.min(position.y, maxY))
  }
}

/**
 * Constrain a group of selected icons as a unit (maintains relative positions)
 * @param {Array<{id, position}>} iconPositions - Array of icon positions
 * @param {Object} delta - Drag delta { x, y }
 * @param {Object} constraints - Constraints from calculateIconConstraints
 * @returns {Array<{id, position}>} Constrained positions for all icons
 */
export function constrainIconGroup(iconPositions, delta, constraints) {
  const { maxX, maxY } = constraints

  // Calculate new positions for all icons
  const newPositions = iconPositions.map(({ id, position }) => ({
    id,
    oldPosition: position,
    newPosition: {
      x: position.x + delta.x,
      y: position.y + delta.y
    }
  }))

  // Calculate bounding box of the group
  const boundingBox = newPositions.reduce((box, item) => ({
    minX: Math.min(box.minX, item.newPosition.x),
    maxX: Math.max(box.maxX, item.newPosition.x),
    minY: Math.min(box.minY, item.newPosition.y),
    maxY: Math.max(box.maxY, item.newPosition.y)
  }), {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity
  })

  // Calculate constraint adjustments for the group
  let adjustX = 0
  let adjustY = 0

  // If group goes off left edge
  if (boundingBox.minX < 0) {
    adjustX = -boundingBox.minX
  }
  // If group goes off right edge
  if (boundingBox.maxX > maxX) {
    adjustX = maxX - boundingBox.maxX
  }
  // If group goes off top edge
  if (boundingBox.minY < 0) {
    adjustY = -boundingBox.minY
  }
  // If group goes off bottom edge
  if (boundingBox.maxY > maxY) {
    adjustY = maxY - boundingBox.maxY
  }

  // Apply group adjustment to all icons
  return newPositions.map(({ id, newPosition }) => ({
    id,
    position: {
      x: Math.max(0, Math.min(newPosition.x + adjustX, maxX)),
      y: Math.max(0, Math.min(newPosition.y + adjustY, maxY))
    }
  }))
}

/**
 * Debounce function for resize events
 * @param {Function} func - Function to debounce
 * @param {number} wait - Debounce delay in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
