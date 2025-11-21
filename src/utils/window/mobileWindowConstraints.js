/**
 * Mobile Window Constraints Utility
 * Calculates optimal window size and position for different device types
 * Handles responsive window sizing, keyboard adjustments, and device-specific constraints
 */

import {
  getDeviceType,
  getViewportSize,
  isVirtualKeyboardOpen,
  DEVICE_TYPES
} from '../device/deviceUtils'

/**
 * Get device-specific constraint configuration
 * @param {string} deviceType - Device type from DEVICE_TYPES
 * @returns {Object} Constraint configuration
 */
export const getDeviceConstraints = (deviceType) => {
  const constraints = {
    [DEVICE_TYPES.MOBILE]: {
      padding: 20,
      maxWidthRatio: 0.95,
      maxHeightRatio: 0.85,
      minTouchTarget: 48
    },
    [DEVICE_TYPES.TABLET]: {
      padding: 30,
      maxWidthRatio: 0.90,
      maxHeightRatio: 0.80,
      minTouchTarget: 44
    },
    [DEVICE_TYPES.DESKTOP]: {
      padding: 0,
      maxWidthRatio: 1.0,
      maxHeightRatio: 1.0,
      minTouchTarget: 32
    }
  }

  return constraints[deviceType] || constraints[DEVICE_TYPES.DESKTOP]
}

/**
 * Get available screen space accounting for device padding and keyboard
 * @param {string} deviceType - Device type from DEVICE_TYPES
 * @returns {Object} Available width and height
 */
export const getAvailableSpace = (deviceType = null) => {
  const currentDeviceType = deviceType || getDeviceType()
  const viewport = getViewportSize()
  const constraint = getDeviceConstraints(currentDeviceType)
  const keyboardHeight = isVirtualKeyboardOpen()
    ? viewport.height - viewport.visualHeight
    : 0

  // Taskbar height (50px)
  const taskbarHeight = 50

  return {
    width: viewport.width - constraint.padding * 2,
    height: (viewport.visualHeight || viewport.height) - constraint.padding * 2 - keyboardHeight - taskbarHeight,
    viewport,
    constraint,
    keyboardHeight
  }
}

/**
 * Calculate optimal window size based on device type and app configuration
 * @param {Object} appConfig - App configuration object
 * @param {string} deviceType - Device type (optional, auto-detected if not provided)
 * @returns {Object} Optimal size with width and height
 */
export const calculateOptimalSize = (appConfig, deviceType = null) => {
  const currentDeviceType = deviceType || getDeviceType()
  const { width: availableWidth, height: availableHeight } = getAvailableSpace(currentDeviceType)

  const baseSize = appConfig.defaultSize || { width: 400, height: 300 }
  const minSize = appConfig.minSize || { width: 200, height: 100 }
  let optimalSize = { ...baseSize }

  switch (currentDeviceType) {
    case DEVICE_TYPES.MOBILE:
      // Mobile: prioritize usability over exact app specifications
      if (appConfig.canResize === false) {
        // For non-resizable apps like Calculator, ensure they fit
        optimalSize.width = Math.min(baseSize.width, availableWidth)
        optimalSize.height = Math.min(baseSize.height, availableHeight)
      } else {
        // For resizable apps, use responsive sizing
        switch (appConfig.id) {
          case 'notepad':
          case 'word-processor':
            // Text editors: use full available screen
            optimalSize.width = availableWidth
            optimalSize.height = availableHeight
            break

          case 'my-computer':
          case 'recycle-bin':
            // File explorers: use full available screen
            optimalSize.width = availableWidth
            optimalSize.height = availableHeight
            break

          case 'aiadventure':
          case 'aiadventure-v2':
          case 'pinball':
            // Games: fullscreen on mobile
            optimalSize.width = availableWidth
            optimalSize.height = availableHeight
            break

          default:
            // Default apps: use full available screen on mobile
            optimalSize.width = availableWidth
            optimalSize.height = availableHeight
        }
      }
      break

    case DEVICE_TYPES.TABLET:
      // Tablet: balance between mobile and desktop behavior
      optimalSize.width = Math.min(baseSize.width, availableWidth)
      optimalSize.height = Math.min(baseSize.height, availableHeight)
      break

    default:
      // Desktop: use original sizing logic
      break
  }

  // Ensure minimum size constraints are met (but not on mobile - let it shrink to fit)
  if (currentDeviceType !== DEVICE_TYPES.MOBILE) {
    optimalSize.width = Math.max(optimalSize.width, minSize.width)
    optimalSize.height = Math.max(optimalSize.height, minSize.height)
  }

  return optimalSize
}

/**
 * Calculate optimal window position based on device type
 * @param {Object} size - Window size {width, height}
 * @param {Object} options - Options including desired position
 * @param {string} deviceType - Device type (optional)
 * @returns {Object} Optimal position with x and y
 */
export const calculateOptimalPosition = (size, options = {}, deviceType = null) => {
  const currentDeviceType = deviceType || getDeviceType()
  const { width: availableWidth, height: availableHeight, viewport, constraint } = getAvailableSpace(currentDeviceType)

  let optimalPosition = options.position || { x: 100, y: 100 }

  switch (currentDeviceType) {
    case DEVICE_TYPES.MOBILE:
      // Position at top-left with padding on mobile (windows fill the screen)
      optimalPosition = {
        x: constraint.padding,
        y: constraint.padding
      }
      break

    case DEVICE_TYPES.TABLET:
      // Slightly offset positioning on tablet
      optimalPosition = {
        x: Math.max(constraint.padding, Math.min(options.position?.x || 100, availableWidth - size.width)),
        y: Math.max(constraint.padding, Math.min(options.position?.y || 100, availableHeight - size.height))
      }
      break

    default:
      // Desktop: use provided position
      break
  }

  // Final boundary check
  if (optimalPosition.x + size.width > viewport.width - constraint.padding) {
    optimalPosition.x = viewport.width - size.width - constraint.padding
  }
  if (optimalPosition.y + size.height > (viewport.visualHeight || viewport.height) - constraint.padding) {
    optimalPosition.y = (viewport.visualHeight || viewport.height) - size.height - constraint.padding
  }

  optimalPosition.x = Math.max(constraint.padding, optimalPosition.x)
  optimalPosition.y = Math.max(constraint.padding, optimalPosition.y)

  return optimalPosition
}

/**
 * Apply position constraints to ensure window stays within viewport bounds
 * @param {Object} position - Desired position {x, y}
 * @param {Object} windowSize - Window size {width, height}
 * @param {string} deviceType - Device type (optional)
 * @returns {Object} Constrained position
 */
export const applyPositionConstraints = (position, windowSize, deviceType = null) => {
  const currentDeviceType = deviceType || getDeviceType()
  const { viewport, constraint } = getAvailableSpace(currentDeviceType)

  let constrainedPosition = { ...position }

  // Ensure window doesn't go off-screen horizontally
  constrainedPosition.x = Math.max(
    constraint.padding,
    Math.min(constrainedPosition.x, viewport.width - windowSize.width - constraint.padding)
  )

  // Ensure window doesn't go off-screen vertically
  constrainedPosition.y = Math.max(
    constraint.padding,
    Math.min(constrainedPosition.y, (viewport.visualHeight || viewport.height) - windowSize.height - constraint.padding)
  )

  return constrainedPosition
}

/**
 * Apply size constraints to ensure window meets min/max requirements
 * @param {Object} size - Desired size {width, height}
 * @param {Object} appConfig - App configuration with minSize
 * @param {string} deviceType - Device type (optional)
 * @returns {Object} Constrained size
 */
export const applySizeConstraints = (size, appConfig, deviceType = null) => {
  const currentDeviceType = deviceType || getDeviceType()
  const { width: availableWidth, height: availableHeight } = getAvailableSpace(currentDeviceType)
  const minSize = appConfig.minSize || { width: 200, height: 100 }

  let constrainedSize = { ...size }

  // Ensure minimum size
  constrainedSize.width = Math.max(constrainedSize.width, minSize.width)
  constrainedSize.height = Math.max(constrainedSize.height, minSize.height)

  // Ensure doesn't exceed available space
  constrainedSize.width = Math.min(constrainedSize.width, availableWidth)
  constrainedSize.height = Math.min(constrainedSize.height, availableHeight)

  return constrainedSize
}

/**
 * Calculate optimal window size and position (main function)
 * This replaces the getMobileWindowSize function from useUserStore
 * @param {Object} appConfig - App configuration object
 * @param {string} deviceType - Device type (optional, auto-detected if not provided)
 * @param {Object} options - Additional options (position, etc.)
 * @returns {Object} Complete window configuration with size, position, minSize, deviceType, constraints
 */
export const getMobileWindowSize = (appConfig, deviceType = null, options = {}) => {
  const currentDeviceType = deviceType || getDeviceType()
  const constraint = getDeviceConstraints(currentDeviceType)
  const minSize = appConfig.minSize || { width: 200, height: 100 }

  // Calculate optimal size
  const optimalSize = calculateOptimalSize(appConfig, currentDeviceType)

  // Calculate optimal position
  const optimalPosition = calculateOptimalPosition(optimalSize, options, currentDeviceType)

  return {
    size: optimalSize,
    position: optimalPosition,
    minSize,
    deviceType: currentDeviceType,
    constraints: constraint
  }
}
